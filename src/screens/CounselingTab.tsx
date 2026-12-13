import { QuestyPose } from "@/components/QuestyPose";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUp, Bell, CalendarDays, Check, Compass, MessageCircle, PenLine, Plus, UserRound, X } from "lucide-react";
import { Questy } from "@/components/ui";
import { saveHomeProfile } from "@/lib/account";
import { openPaywall, useIsPremium } from "@/components/Paywall";
import { commitMetrics, describeMetrics } from "@/lib/metricCommit";
import {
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
import { SUGGESTIONS } from "@/lib/questy";
import { useOnboarding } from "@/onboarding/store";
import type { Profile } from "@/onboarding/types";
import { cn } from "@/lib/utils";
import { ToolBody } from "./CounselingTools";
import "./counseling.css";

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
  const today = new Date().toDateString();
  const todayChats = visibleChats.filter((item) => new Date(item.updatedAt).toDateString() === today);
  const earlierChats = visibleChats.filter((item) => new Date(item.updatedAt).toDateString() !== today);
  const panelUnread = notes.filter((note) => note.unread).length;

  useEffect(() => {
    if (!notesOpen && !chatsOpen) return undefined;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setNotesOpen(false);
        setChatsOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [notesOpen, chatsOpen]);

  const empty = chat.messages.length === 0 && !thinking;
  const firstName = (profile.firstName || profile.name).trim().split(/\s+/)[0];
  const recentChat = chat.chats[0];
  function resumeRecent() {
    if (!recentChat) return;
    turnToken += 1;
    setThinking(false);
    publish({ chats: snapshot().chats, activeId: recentChat.id, messages: recentChat.messages }, profileRef.current);
  }

  return (
    <div className={cn("counseling-screen", empty && "counseling-screen-empty", chatsOpen && "counseling-screen-history-open")}>
      <header className="counseling-header">
        <h1 className="sr-only">Counseling</h1>
        <div className="counseling-header-actions">
        <button type="button" aria-label="Notifications" aria-expanded={notesOpen} onClick={() => { if (notesOpen) { setNotesOpen(false); return; } setNotes(readInbox()); setNotesOpen(true); setChatsOpen(false); markInboxRead(); setUnread(0); }} className="icon-btn relative">
          <Bell size={17} />
          {unread > 0 ? <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--accent-a)] px-1 text-[10px] font-semibold">{unread}</span> : null}
        </button>
        <button type="button" aria-label="Chat history" aria-expanded={chatsOpen} onClick={() => { setChatQuery(""); setNotesOpen(false); setChatsOpen(true); }} className="icon-btn counseling-history-trigger">
          <MessageCircle size={17} /><span>Chat history</span>
        </button>
        <button type="button" aria-label="New chat" onClick={startNewChat} className="icon-btn counseling-new-trigger">
          <Plus size={17} /><span>New chat</span>
        </button>
        {notesOpen ? (
          <section className="counseling-inbox" aria-label="Notifications inbox">
            <div className="counseling-panel-header">
              <Bell size={20} />
              <h2>Notifications</h2>
              {panelUnread > 0 ? <span className="counseling-unread-count">{panelUnread} unread</span> : null}
              <button type="button" aria-label="Close notifications" onClick={() => setNotesOpen(false)}><X size={20} /></button>
            </div>
            <div className="counseling-inbox-list">
              {notes.length === 0 ? <p className="counseling-panel-empty">Questy has not sent a notification yet.</p> : null}
              {notes.map((note) => (
                <button key={note.id} type="button" className={cn("counseling-notification", note.unread && "counseling-notification-unread")} onClick={() => {
                  setNotesOpen(false);
                  if (note.prompt) setDraft(note.prompt);
                  if (note.tab !== "questy") setTab(note.tab);
                }}>
                  {note.tab === "questy" ? <span className="counseling-notification-avatar"><Questy size={42} bounce={false} /></span> : <span className="counseling-notification-avatar"><Bell size={22} /></span>}
                  <span className="counseling-notification-copy">
                    {note.tab === "questy" ? <span className="counseling-notification-kind">Questy check-in</span> : null}
                    <span className="counseling-notification-title">{note.title}</span>
                    <span className="counseling-notification-preview">{note.body}</span>
                    <span className="counseling-notification-date">{new Date(note.at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                  </span>
                  {note.unread ? <span className="counseling-unread-dot" aria-label="Unread" /> : null}
                </button>
              ))}
            </div>
          </section>
        ) : null}
        </div>
      </header>

      <div ref={threadRef} className="counseling-thread">
        {empty ? (
          <div className="counseling-welcome">
            <span className="counseling-launch" aria-hidden="true"><span className="counseling-launch-halo"/><QuestyPose pose="counseling" className="" /></span>
            <h2>What’s your next move{firstName ? `, ${firstName}` : ""}?</h2>
          </div>
        ) : (
          <div className="counseling-conversation">
            <div className="counseling-conversation-title"><span className="counseling-chat-avatar"><Questy size={38} bounce={false} /></span><span>Questy</span></div>
            {chat.messages.map((message) =>
              message.role === "user" ? (
                <p key={message.id} className="chat-user counseling-user-message whitespace-pre-line">
                  {message.text}
                </p>
              ) : (
                <div key={message.id} className="log-in counseling-questy-message">
                  <span className="counseling-chat-avatar">
                    <Questy size={38} bounce={false} />
                  </span>
                  <div className="counseling-questy-content">
                    <p className="counseling-questy-name">Questy</p>
                    <div className="counseling-questy-bubble">
                    {message.prompt ? <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-c)]">{message.prompt.category}</p> : null}
                    <div className="chat-body">{message.text.split("\n").map((line, index) => (line.trim().startsWith("•") ? <p key={index} className="chat-bullet">{line.replace(/^\s*•\s*/, "")}</p> : line.trim() ? <p key={index}>{line}</p> : null))}</div>
                    {message.note ? (
                      <p className="action-receipt mt-3">
                        <Check size={13} /> {message.note}
                      </p>
                    ) : null}
                    </div>
                  </div>
                </div>
              ),
            )}
            {thinking ? (
              <div className="counseling-questy-message">
                <span className="counseling-chat-avatar">
                  <Questy size={38} bounce={false} />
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

      <div className="counseling-bottom">
        <form
          className="composer counseling-composer"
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
            placeholder={empty ? "Ask Questy anything…" : "Ask a follow-up…"}
            className="counseling-input"
          />
          <button type="submit" aria-label="Send" disabled={!draft.trim() || thinking} className="counseling-send">
            <ArrowUp size={24} />
          </button>
        </form>
        {empty && <div className="counseling-focus-actions">
          <button type="button" onClick={() => { setSeed(null); setOpenTool("compare"); }}><Compass size={18}/>Explore schools</button>
          <button type="button" onClick={() => { setDraft(SUGGESTIONS[0].message); document.querySelector<HTMLInputElement>(".counseling-input")?.focus(); }}><UserRound size={18}/>Strengthen my profile</button>
          <button type="button" onClick={() => { setSeed(null); setOpenTool("essays"); }}><PenLine size={18}/>Essay studio</button>
          <button type="button" onClick={() => { setSeed(null); setOpenTool("plan"); }}><CalendarDays size={18}/>Make a plan</button>
        </div>}
        {empty && recentChat && <button type="button" className="counseling-resume" onClick={resumeRecent}><MessageCircle size={23}/><span><small>Continue where you left off</small><strong>{recentChat.title}</strong></span><ArrowRight size={22}/></button>}
        <details className="counseling-more-tools" open={!empty}><summary>More tools</summary><div className="counseling-tools">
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
          <button type="button" onClick={() => send(SUGGESTIONS[0].message)} className="tool-chip">Improve My OVR</button>
        </div></details>
      </div>

      {chatsOpen ? (
        <aside className="counseling-history" aria-label="Chat history">
          <div className="counseling-panel-header">
            <MessageCircle size={22} /><h2>Chat history</h2>
            <button type="button" aria-label="Close chat history" onClick={() => setChatsOpen(false)}><X size={20} /></button>
          </div>
          <div className="counseling-history-actions">
            <input aria-label="Search chats" placeholder="Search chats" value={chatQuery} onChange={(event) => setChatQuery(event.target.value)} />
            <button type="button" onClick={startNewChat}><Plus size={18} />New chat</button>
          </div>
          <div className="counseling-history-list">
            {visibleChats.length === 0 ? <p className="counseling-panel-empty">{chatQuery ? "No chats match your search." : "Start a new chat with Questy."}</p> : null}
            {([["Today", todayChats], ["Earlier", earlierChats]] as const).map(([label, items]) => items.length ? (
              <section key={label} className="counseling-history-group">
                <h3>{label}</h3>
                {items.map((item) => (
                  <button key={item.id} type="button" aria-current={item.id === chat.activeId ? "true" : undefined} onClick={() => {
                    turnToken += 1;
                    setThinking(false);
                    publish({ chats: snapshot().chats, activeId: item.id, messages: item.messages }, profileRef.current);
                    setChatsOpen(false);
                    setChatQuery("");
                  }} className={cn("counseling-history-row", item.id === chat.activeId && "counseling-history-row-active")}>
                    <span className="counseling-history-row-title">{item.title}</span>
                    <span className="counseling-history-row-preview">{item.preview}</span>
                  </button>
                ))}
              </section>
            ) : null)}
          </div>
        </aside>
      ) : null}
      {notesOpen || chatsOpen ? <button type="button" className="counseling-panel-outside" aria-label="Close panel" onClick={() => { setNotesOpen(false); setChatsOpen(false); }} /> : null}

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

