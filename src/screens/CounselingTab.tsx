import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Bell, Check, MessageCircle, Plus, X } from "lucide-react";
import { ToolGlyph } from "@/components/ToolGlyph";
import { ActionButton, Questy } from "@/components/ui";
import { saveHomeProfile } from "@/lib/account";
import { openPaywall, useIsPremium } from "@/components/Paywall";
import { commitMetrics, describeMetrics } from "@/lib/metricCommit";
import {
  STARTER_PROMPTS,
  TOOLS,
  insertMention,
  loadChats,
  mentionQuery,
  nextReplyCount,
  pullChats,
  saveChats,
  syncChats,
  toolFromText,
  type ChatMessage,
  type ChatPrompt,
  type SavedChat,
  type ToolId,
} from "@/lib/counseling";
import { markInboxRead, readInbox, unreadCount, type QuestyNote } from "@/lib/reminders";
import { askQuesty } from "@/lib/questyApi";
import { isSmallTalk, promptQuestions, questyTurn, specificPrompt } from "@/lib/questyChat";
import { featureFromText, featureSummary, type FeatureRun } from "@/lib/questyTools";
import { factsFromStatement } from "@/lib/questyFacts";
import { SUGGESTIONS, suggestionIndex } from "@/lib/questy";
import { useOnboarding } from "@/onboarding/store";
import type { Profile } from "@/onboarding/types";
import { cn } from "@/lib/utils";
import { ToolBody } from "./CounselingTools";

type ChatState = { chats: SavedChat[]; activeId: string | null; messages: ChatMessage[] };

let memory: ChatState | null = null;
let turnToken = 0;
const listeners = new Set<() => void>();

function snapshot(): ChatState {
  if (!memory) memory = loadChats();
  return memory;
}

function publish(next: ChatState, profile: Profile) {
  memory = next;
  saveChats(next.chats, next.activeId, next.messages);
  listeners.forEach((listener) => listener());
  void syncChats(profile, next.chats, next.activeId, next.messages);
}

function useChatMemory(): ChatState {
  const [, setTick] = useState(0);
  useEffect(() => {
    const listener = () => setTick((value) => value + 1);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);
  return snapshot();
}

const TOOL_KEY = "sq-counseling-tools-v1";

function readTools(): Record<string, unknown> {
  try {
    const raw = localStorage.getItem(TOOL_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function CounselingTab({ setTab }: { setTab: (tab: "questy" | "discover" | "update") => void }) {
  const { profile, update } = useOnboarding();
  const premium = useIsPremium();
  const chat = useChatMemory();
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [chatsOpen, setChatsOpen] = useState(false);
  const [chatQuery, setChatQuery] = useState("");
  const [notesOpen, setNotesOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [suggestion, setSuggestion] = useState(() => suggestionIndex(new Date()));
  const [notes, setNotes] = useState<QuestyNote[]>([]);
  const [openTool, setOpenTool] = useState<ToolId | null>(null);
  const [seed, setSeed] = useState<[string, string] | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [toolNote, setToolNote] = useState("");
  const [tools, setTools] = useState<Record<string, unknown>>(readTools);
  const [flash, setFlash] = useState<ToolId | null>(null);
  const pendingFlash = useRef<ToolId | null>(null);
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profile.signedIn) return undefined;
    let cancel = false;
    void pullChats().then((remote) => {
      if (cancel || !remote) return;
      const local = snapshot();
      const remoteTime = remote.chats[0]?.updatedAt ?? "";
      const localTime = local.chats[0]?.updatedAt ?? "";
      if (remoteTime > localTime) publish({ chats: remote.chats, activeId: remote.activeId, messages: remote.messages }, profileRef.current);
    });
    return () => {
      cancel = true;
    };
  }, [profile.signedIn]);

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight });
  }, [chat.messages, thinking]);

  useEffect(() => {
    const refresh = () => setUnread(unreadCount());
    refresh();
    window.addEventListener("questy-inbox", refresh);
    return () => window.removeEventListener("questy-inbox", refresh);
  }, []);

  function commit(next: ChatMessage[], activeId = chat.activeId) {
    const id = next.length ? activeId ?? crypto.randomUUID() : null;
    let chats = chat.chats;
    if (next.length && id) {
      const title = next.find((message) => message.role === "user")?.text.slice(0, 64) || "New chat";
      const preview = next[next.length - 1]?.text ?? "";
      chats = [{ id, title, preview, messages: next, updatedAt: new Date().toISOString() }, ...chats.filter((item) => item.id !== id)];
    }
    publish({ chats, activeId: id, messages: next }, profileRef.current);
  }

  function beginFeature(run: FeatureRun) {
    setAskOpen(false);
    setToolNote("");
    if (run.tool === "compare" && run.inputs.length >= 2) {
      setSeed([run.inputs[0], run.inputs[1]]);
      setFocus(null);
    } else if (run.tool === "odds" && run.inputs[0]) {
      setFocus(run.inputs[0]);
      setSeed(null);
    } else {
      setSeed(null);
      setFocus(null);
    }
    setOpenTool(run.tool);
    if (run.tool !== "compare" && run.tool !== "odds") return;
    const token = turnToken;
    void featureSummary(profileRef.current, run).then((text) => {
      if (token !== turnToken) return;
      setThinking(false);
      setToolNote(text);
      const current = snapshot().messages;
      publish(archive([...current, { id: crypto.randomUUID(), role: "questy", text }], snapshot()), profileRef.current);
    }).catch(() => {
      if (token !== turnToken) return;
      setThinking(false);
      const text = `I opened ${run.tool === "compare" ? "Compare" : "Odds"} for ${run.inputs.join(" and ")}, and the catalog did not answer.`;
      setToolNote(text);
      const current = snapshot().messages;
      publish(archive([...current, { id: crypto.randomUUID(), role: "questy", text }], snapshot()), profileRef.current);
    });
  }

  function send(text: string) {
    const next = text.trim();
    if (!next || thinking) return;
    const run = featureFromText(next);
    if (run) {
      const user: ChatMessage = { id: crypto.randomUUID(), role: "user", text: next };
      update(nextReplyCount(profileRef.current));
      commit([...chat.messages, user]);
      setDraft("");
      setThinking(true);
      ++turnToken;
      beginFeature(run);
      return;
    }
    const named = toolFromText(next);
    setAskOpen(false);
    if (named) {
      setDraft("");
      setSeed(null);
      setFocus(null);
      setToolNote("");
      setOpenTool(named);
      return;
    }
    const facts = premium ? factsFromStatement(next) : null;
    if (facts) {
      const patch = {
        ...(facts.sat ? { sat: facts.sat } : {}),
        ...(facts.previousSat ? { previousSat: facts.previousSat } : {}),
        ...(facts.act ? { act: facts.act } : {}),
      };
      if (Object.keys(patch).length) {
        const full = commitMetrics(profileRef.current, patch);
        profileRef.current = { ...profileRef.current, ...full };
        update(full);
      }
    }
    const user: ChatMessage = { id: crypto.randomUUID(), role: "user", text: next };
    update(nextReplyCount(profileRef.current));
    const withUser = [...chat.messages, user];
    commit(withUser);
    setDraft("");
    setThinking(true);
    const token = ++turnToken;
    const history = withUser.filter((message) => message.role === "user" || message.role === "questy");
    void askQuesty(profileRef.current, next, history).then((remote) => {
      if (token !== turnToken) return;
      setThinking(false);
      const current = snapshot().messages;
      const local = questyTurn(profileRef.current, next, history);
      const remotePrompt = specificPrompt(remote?.prompt);
      const fuller = promptQuestions(remotePrompt).length >= promptQuestions(local.prompt).length ? remotePrompt : local.prompt;
      const prompt = isSmallTalk(next) ? undefined : fuller ?? remotePrompt ?? local.prompt;
      const modelTool = remote?.tool && TOOLS.some((item) => item.id === remote.tool?.tool) ? remote.tool : undefined;
      if (modelTool && ((modelTool.tool === "compare" && modelTool.inputs.length >= 2) || (modelTool.tool === "odds" && modelTool.inputs.length >= 1))) {
        beginFeature(modelTool);
        return;
      }
      if (modelTool) {
        setSeed(null);
        setFocus(null);
        setToolNote("");
        setOpenTool(modelTool.tool);
      }
      let turn = remote ? { text: remote.text, prompt, patch: local.patch } : { ...local, prompt };
      let metricNote: string | undefined;
      if (remote?.metrics) {
        const summary = describeMetrics(remote.metrics);
        if (premium) {
          const full = commitMetrics(profileRef.current, remote.metrics);
          profileRef.current = { ...profileRef.current, ...full };
          update(full);
          metricNote = `Updated ${summary} · OVR now ${full.savedScores?.overall ?? "—"}`;
        } else {
          turn = { ...turn, text: `${turn.text}\n\nI can log ${summary} to your Metrics once you're on Premium.` };
          openPaywall("Let Questy update your metrics.");
        }
      }
      if (local.patch) {
        const stored = { ...profileRef.current, ...local.patch };
        profileRef.current = stored;
        update(local.patch);
        void saveHomeProfile(stored);
      }
      publish(
        archive([...current, { id: crypto.randomUUID(), role: "questy", text: turn.text, prompt: turn.prompt, ...(metricNote ? { note: metricNote } : {}) }], snapshot()),
        profileRef.current,
      );
    });
  }

  function startNewChat() {
    turnToken += 1;
    setThinking(false);
    const current = snapshot();
    if (current.messages.length) {
      publish({ ...archive(current.messages, current), messages: [], activeId: null }, profileRef.current);
    } else {
      publish({ ...current, messages: [], activeId: null }, profileRef.current);
    }
    setChatsOpen(false);
    setChatQuery("");
    setDraft("");
  }

  function saveTool(value: unknown) {
    if (!openTool) return;
    const next = { ...tools, [openTool]: value };
    setTools(next);
    localStorage.setItem(TOOL_KEY, JSON.stringify(next));
    pendingFlash.current = openTool;
  }

  useEffect(() => {
    if (openTool || !pendingFlash.current) return undefined;
    const id = pendingFlash.current;
    pendingFlash.current = null;
    setFlash(id);
    const timer = window.setTimeout(() => setFlash((current) => (current === id ? null : current)), 1000);
    return () => window.clearTimeout(timer);
  }, [openTool]);

  const latest = chat.messages[chat.messages.length - 1];
  const livePrompt = !thinking && latest?.role === "questy" ? latest.prompt : undefined;
  const mention = mentionQuery(draft);
  const mentioned = mention == null ? [] : TOOLS.filter((tool) => tool.label.toLowerCase().includes(mention));
  const visibleChats = chat.chats.filter((item) => {
    const needle = chatQuery.trim().toLowerCase();
    if (!needle) return true;
    return item.title.toLowerCase().includes(needle) || item.preview.toLowerCase().includes(needle);
  });

  const empty = chat.messages.length === 0 && !thinking;

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-8.5rem)] max-w-[780px] flex-col">
      <header className="mb-5 flex items-center gap-3">
        <span className="agent-orb relative grid h-11 w-11 shrink-0 place-items-center rounded-full">
          <Questy size={30} bounce={false} />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <h1 className="text-[20px] tracking-[-0.02em]">Questy</h1>
          <p className="flex items-center gap-1.5 text-[12px] text-[var(--ink-3)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-c)] shadow-[0_0_8px_var(--accent-c)]" />
            Counselor agent · knows your file
          </p>
        </div>
        <button type="button" aria-label="Notifications" onClick={() => { markInboxRead(); setUnread(0); setNotes(readInbox()); setNotesOpen(true); }} className="icon-btn relative">
          <Bell size={17} />
          {unread > 0 ? <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--accent-a)] px-1 text-[10px] font-semibold">{unread}</span> : null}
        </button>
        <button type="button" aria-label="Chats" onClick={() => { setChatQuery(""); setChatsOpen(true); }} className="icon-btn">
          <MessageCircle size={17} />
        </button>
        <button type="button" aria-label="New chat" onClick={startNewChat} className="icon-btn">
          <Plus size={17} />
        </button>
      </header>

      <div ref={threadRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {empty ? (
          <div className="flex flex-1 flex-col justify-center py-6">
            <h2 className="text-[34px] leading-[1.05] tracking-[-0.035em] sm:text-[40px]">
              What are we working on,
              <br />
              <span className="text-[var(--ink-3)]">{profile.name?.split(" ")[0] || "today"}?</span>
            </h2>
            <p className="mt-3 max-w-[460px] text-[14.5px] text-[var(--ink-2)]">
              Odds, school lists, essays, aid, test plans. Tell me a new score and I&apos;ll update your metrics.
            </p>
            <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
              {STARTER_PROMPTS.slice(0, 4).map((prompt, index) => (
                <button key={prompt} type="button" onClick={() => send(prompt)} className="starter group">
                  <span className="kbd">{index + 1}</span>
                  <span className="flex-1 text-left">{prompt}</span>
                  <ArrowUpRight size={15} className="text-[var(--ink-3)] transition group-hover:text-[var(--ink)]" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6 py-2">
            {chat.messages.map((message) =>
              message.role === "user" ? (
                <p key={message.id} className="chat-user ml-auto max-w-[78%] whitespace-pre-line">
                  {message.text}
                </p>
              ) : (
                <div key={message.id} className="log-in flex items-start gap-3">
                  <span className="agent-orb relative mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full">
                    <Questy size={20} bounce={false} />
                  </span>
                  <div className="min-w-0 flex-1 text-[var(--ink)]">
                    {message.prompt ? <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-c)]">{message.prompt.category}</p> : null}
                    <div className="chat-body">{message.text.split("\n").map((line, index) => (line.trim().startsWith("•") ? <p key={index} className="chat-bullet">{line.replace(/^\s*•\s*/, "")}</p> : line.trim() ? <p key={index}>{line}</p> : null))}</div>
                    {message.note ? (
                      <p className="action-receipt mt-3">
                        <Check size={13} /> {message.note}
                      </p>
                    ) : null}
                  </div>
                </div>
              ),
            )}
            {thinking ? (
              <div className="flex items-start gap-3">
                <span className="agent-orb relative mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full">
                  <Questy size={20} bounce={false} />
                </span>
                <div className="flex flex-col gap-1.5 pt-1 text-[13px] text-[var(--ink-3)]">
                  <span className="shimmer-text">Reading your file · checking schools · drafting advice</span>
                  <span className="thinking-dots" aria-hidden="true"><i /><i /><i /></span>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {livePrompt ? <QuestionCard key={promptQuestions(livePrompt).map((item) => item.question).join("|")} prompt={livePrompt} onSubmit={send} /> : null}

      {mention != null && mentioned.length ? (
        <div className="mb-2 flex gap-2 overflow-x-auto">
          {mentioned.map((tool) => (
            <button key={tool.id} type="button" onClick={() => setDraft(insertMention(draft, tool.label))} className="tool-chip">
              {tool.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="composer-wrap sticky bottom-24 mt-4 md:bottom-4">
        <form
          className="composer flex items-center gap-2 rounded-[22px] px-2"
          onSubmit={(event) => {
            event.preventDefault();
            send(draft);
          }}
        >
          <input
            autoFocus
            aria-label="Ask Questy anything"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (!draft && empty && /^[1-4]$/.test(event.key)) {
                event.preventDefault();
                const prompt = STARTER_PROMPTS[Number(event.key) - 1];
                if (prompt) send(prompt);
              }
            }}
            placeholder={premium ? "Ask anything college — or tell me a new score…" : "Ask anything about college…"}
            className="h-14 w-full bg-transparent pl-3 text-[15px] outline-none placeholder:text-[var(--ink-3)]"
          />
          <button type="submit" aria-label="Send" disabled={!draft.trim() || thinking} className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-[14px] transition", draft.trim() && !thinking ? "bg-[var(--accent-a)] text-white shadow-[0_8px_24px_-8px_var(--accent-a)]" : "text-[var(--ink-3)]")}>
            <ArrowUp size={17} />
          </button>
        </form>
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {TOOLS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => {
                setSeed(null);
                setOpenTool(tool.id);
              }}
              className={cn("tool-chip", flash === tool.id && "tool-chip-flash")}
            >
              {tool.label}
            </button>
          ))}
          {!draft.trim() ? (
            <button type="button" onClick={() => send(SUGGESTIONS[suggestion].message)} onContextMenu={(event) => { event.preventDefault(); setSuggestion((index) => (index + 1) % SUGGESTIONS.length); }} className="tool-chip ml-auto shrink-0 text-[var(--accent-c)]">
              {SUGGESTIONS[suggestion].title}
            </button>
          ) : null}
        </div>
      </div>

      {notesOpen ? (
        <div className="sheet-backdrop fixed inset-0 z-40 grid place-items-center px-5" onClick={() => setNotesOpen(false)}>
          <div className="pay-card max-h-[70vh] w-full max-w-[440px] overflow-y-auto rounded-[26px] p-5" onClick={(event) => event.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[22px] font-semibold">Notifications</h2>
              <button type="button" aria-label="Close" onClick={() => setNotesOpen(false)}><X size={18} /></button>
            </div>
            {notes.length === 0 ? <p className="text-[15px] font-semibold text-white/80">Questy has not sent a notification yet.</p> : null}
            <div className="flex flex-col gap-2">
              {notes.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => {
                    setNotesOpen(false);
                    if (note.prompt) setDraft(note.prompt);
                    if (note.tab !== "questy") setTab(note.tab);
                  }}
                  className="rounded-[16px] bg-white/[0.05] px-3 py-3 text-left hover:bg-white/[0.08]"
                >
                  <span className="block font-semibold">{note.title}</span>
                  <span className="mt-1 block text-[14px] font-semibold text-white/80">{note.body}</span>
                  <span className="mt-1 block text-[12px] font-bold text-white/50">{new Date(note.at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {chatsOpen ? (
        <div className="app-bg fixed inset-0 z-40 overflow-y-auto px-5 pb-10 pt-6 text-white">
          <div className="mx-auto max-w-[760px]">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-[32px] font-semibold">Chats</h2>
                <p className="text-[14px] font-semibold text-white/70">{chat.chats.length === 0 ? "Start with Questy" : `${chat.chats.length} with Questy`}</p>
              </div>
              <button type="button" aria-label="Close" onClick={() => setChatsOpen(false)} className="grid h-10 w-10 place-items-center"><X size={20} /></button>
            </div>
            <button type="button" onClick={startNewChat} className="w-full glass rounded-[18px] px-4 py-4 text-left">
              <span className="block text-[16px] font-semibold">Start a new chat</span>
            </button>
            <input
              aria-label="Search chats"
              placeholder="Search chats"
              value={chatQuery}
              onChange={(event) => setChatQuery(event.target.value)}
              className="mt-3 h-12 w-full rounded-[16px] field-plain border border-white/10 bg-white/[0.03] px-4 outline-none"
            />
            <div className="mt-3 flex flex-col gap-2">
              {visibleChats.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    turnToken += 1;
                    setThinking(false);
                    publish({ chats: snapshot().chats, activeId: item.id, messages: item.messages }, profileRef.current);
                    setChatsOpen(false);
                    setChatQuery("");
                  }}
                  className="glass rounded-[18px] px-4 py-3 text-left"
                >
                  <span className="block font-semibold">{item.title}</span>
                  <span className="mt-1 block truncate text-[13px] font-semibold text-white/60">{item.preview}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {openTool ? (
        <div className="sheet-backdrop fixed inset-0 z-40 grid place-items-end px-4 pb-8 sm:place-items-center" onClick={() => setOpenTool(null)}>
          <div className="pay-card max-h-[78vh] w-full max-w-[560px] overflow-y-auto rounded-[28px] p-5" onClick={(event) => event.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[22px] font-semibold">{TOOLS.find((tool) => tool.id === openTool)?.label}</h2>
              <button type="button" aria-label="Close" onClick={() => setOpenTool(null)}><X size={18} /></button>
            </div>
            <ToolBody
              tool={openTool}
              profile={profile}
              saved={tools[openTool] ?? null}
              seed={seed}
              focus={focus}
              onSave={saveTool}
              onProfile={(patch) => {
                update(patch);
                void saveHomeProfile({ ...profileRef.current, ...patch });
              }}
            />
            {toolNote ? <p className="mt-4 text-[15px] font-semibold leading-6">{toolNote}</p> : null}
          </div>
        </div>
      ) : null}

    </div>
  );
}

function QuestionCard({ prompt, onSubmit }: { prompt: ChatPrompt; onSubmit: (text: string) => void }) {
  const questions = promptQuestions(prompt);
  const [picks, setPicks] = useState<string[]>(() => questions.map(() => ""));
  function choose(index: number, option: string) {
    if (questions.length === 1) {
      onSubmit(option);
      return;
    }
    const next = picks.map((pick, item) => (item === index ? option : pick));
    setPicks(next);
    if (next.every(Boolean)) onSubmit(questions.map((item, itemIndex) => `${item.question} ${next[itemIndex]}`).join("\n"));
  }

  // Type a number to answer: the first unanswered question takes the Nth option.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA)$/.test(target.tagName)) return;
      if (event.metaKey || event.ctrlKey || event.altKey || !/^[1-9]$/.test(event.key)) return;
      const open = questions.findIndex((_, index) => !picks[index]);
      if (open < 0) return;
      const option = questions[open].options[Number(event.key) - 1];
      if (!option) return;
      event.preventDefault();
      choose(open, option);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picks, questions]);

  return (
    <section className="glass mb-3 max-h-80 overflow-y-auto rounded-[26px] p-5">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-[var(--ink-3)] uppercase">{prompt.category}</p>
        <span className="text-[12px] text-[var(--ink-3)]">type 1–{Math.max(...questions.map((item) => item.options.length))} to answer</span>
      </div>
      <div className="mt-3 flex flex-col gap-4">
        {questions.map((item, index) => (
          <div key={item.question}>
            <p className="text-[16px] font-semibold">{item.question}</p>
            <div className="mt-2 flex flex-col gap-2">
              {item.options.map((option) => {
                const selected = picks[index] === option;
                return (
                  <button key={option} type="button" aria-pressed={selected} onClick={() => choose(index, option)} className={cn("flex w-full items-center gap-3 rounded-[16px] border px-3 py-3 text-left text-[14px] font-bold", selected ? "border-[#8ea0ff] bg-[#8ea0ff]/15" : "border-white/10 bg-white/5")}>
                    <span className={cn("grid h-4 w-4 shrink-0 place-items-center rounded-full border", selected ? "border-[#8ea0ff] bg-[#8ea0ff]" : "border-[#8ea0ff]")} />
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function archive(messages: ChatMessage[], state: ChatState): ChatState {
  if (!messages.length) return { ...state, messages, activeId: null };
  const id = state.activeId ?? crypto.randomUUID();
  const title = messages.find((message) => message.role === "user")?.text.slice(0, 64) || "New chat";
  const preview = messages[messages.length - 1]?.text ?? "";
  return {
    messages,
    activeId: id,
    chats: [{ id, title, preview, messages, updatedAt: new Date().toISOString() }, ...state.chats.filter((item) => item.id !== id)],
  };
}

