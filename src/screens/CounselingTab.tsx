import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Image as ImageIcon, MessageCircle, RefreshCw, Send, X } from "lucide-react";
import { ToolGlyph } from "@/components/ToolGlyph";
import { ActionButton, Questy } from "@/components/ui";
import { saveHomeProfile } from "@/lib/account";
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
    const facts = factsFromStatement(next);
    if (facts) {
      const patch = {
        ...(facts.sat ? { sat: facts.sat } : {}),
        ...(facts.previousSat ? { previousSat: facts.previousSat } : {}),
        ...(facts.act ? { act: facts.act } : {}),
      };
      if (Object.keys(patch).length) {
        update(patch);
        void saveHomeProfile({ ...profileRef.current, ...patch });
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
      const turn = remote ? { text: remote.text, prompt, patch: local.patch } : { ...local, prompt };
      if (local.patch) {
        const stored = { ...profileRef.current, ...local.patch };
        profileRef.current = stored;
        update(local.patch);
        void saveHomeProfile(stored);
      }
      publish(
        archive([...current, { id: crypto.randomUUID(), role: "questy", text: turn.text, prompt: turn.prompt }], snapshot()),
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

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-8.5rem)] max-w-[760px] flex-col">
      <header className="relative mb-4 flex items-center justify-between">
        <button type="button" aria-label="Notifications" onClick={() => { markInboxRead(); setUnread(0); setNotes(readInbox()); setNotesOpen(true); }} className="relative grid h-10 w-10 place-items-center">
          <Bell size={22} />
          {unread > 0 ? <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-[#2745c7] px-1 text-[10px] font-black">{unread}</span> : null}
        </button>
        <h1 className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-[34px] font-black">Questy</h1>
        <button type="button" aria-label="Chats" onClick={() => { setChatQuery(""); setChatsOpen(true); }} className="grid h-10 w-10 place-items-center rounded-full bg-[rgb(14,22,52)]">
          <MessageCircle size={18} />
        </button>
      </header>

      <div ref={threadRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {chat.messages.length === 0 && !thinking ? (
          <div className="grid flex-1 place-items-center">
            <button type="button" aria-label="Ask Questy" onClick={() => setAskOpen(true)} className="grid h-64 w-64 place-items-center rounded-full bg-[rgb(14,22,52)]">
              <Questy size={180} />
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 py-2">
            {chat.messages.map((message) =>
              message.role === "user" ? (
                <p key={message.id} className="ml-auto max-w-[85%] rounded-[18px] bg-[#2745c7] px-4 py-3 text-[15px] font-bold text-white">
                  {message.text}
                </p>
              ) : (
                <div key={message.id} className="flex items-end gap-2">
                  <Questy size={32} bounce={false} />
                  <div className="max-w-[85%] rounded-[18px] bg-[rgb(46,50,66)] px-4 py-3 text-white">
                    {message.prompt ? <p className="mb-1 text-[11px] font-black tracking-[0.14em] text-[#8ea0ff]">{message.prompt.category.toUpperCase()}</p> : null}
                    <p className="font-serif text-[15px]" style={{ letterSpacing: "0.15px" }}>{message.text}</p>
                  </div>
                </div>
              ),
            )}
            {thinking ? (
              <div className="flex items-end gap-2">
                <Questy size={32} bounce={false} />
                <p className="rounded-[18px] bg-[rgb(46,50,66)] px-4 py-3 font-serif text-[15px] text-white" style={{ letterSpacing: "0.15px" }}>
                  Questy is thinking…
                </p>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {askOpen ? (
        <section className="mb-3 max-h-72 overflow-y-auto rounded-[22px] border border-[#243056] bg-[rgb(14,22,52)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[22px] font-black">Ask Questy</h2>
            <button type="button" aria-label="Close" onClick={() => setAskOpen(false)}><X size={18} /></button>
          </div>
          <div className="flex flex-col gap-2">
            {STARTER_PROMPTS.map((prompt) => (
              <button key={prompt} type="button" onClick={() => send(prompt)} className="rounded-[16px] bg-white/10 px-3 py-3 text-left text-[14px] font-bold">
                {prompt}
              </button>
            ))}
            {TOOLS.map((tool) => (
              <button key={tool.id} type="button" onClick={() => { setAskOpen(false); setSeed(null); setOpenTool(tool.id); }} className="rounded-[16px] bg-white/10 px-3 py-3 text-left text-[14px] font-bold">
                {tool.label}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {livePrompt ? <QuestionCard key={promptQuestions(livePrompt).map((item) => item.question).join("|")} prompt={livePrompt} onSubmit={send} /> : null}

      <div className="mb-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {TOOLS.map((tool) => (
          <button
            key={tool.id}
            type="button"
            onClick={() => {
              setSeed(null);
              setOpenTool(tool.id);
            }}
            className={cn(
              "flex h-[108px] w-[calc((100%-16px)/3)] shrink-0 flex-col items-center justify-center gap-1.5 rounded-[22px] border border-[#2a3568] bg-[rgb(16,22,48)] px-2",
              flash === tool.id && "border-transparent bg-[#34d399] text-[#041018]",
            )}
          >
            <ToolGlyph id={tool.id} />
            <span className="text-[15px] font-black">{tool.label}</span>
          </button>
        ))}
      </div>

      {mention != null && mentioned.length ? (
        <div className="mb-2 flex gap-2 overflow-x-auto">
          {mentioned.map((tool) => (
            <button key={tool.id} type="button" onClick={() => setDraft(insertMention(draft, tool.label))} className="shrink-0 rounded-full bg-[rgb(14,22,52)] px-3 py-2 text-[13px] font-black">
              {tool.label}
            </button>
          ))}
        </div>
      ) : null}

      <form
        className="flex items-center gap-2 rounded-full border border-[#2a3568] bg-[rgb(14,22,52)] px-3"
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
      >
        <button type="button" aria-label="Ask Questy" onClick={() => setAskOpen((open) => !open)} className="grid h-10 w-10 shrink-0 place-items-center text-white/80">
          <ImageIcon size={18} />
        </button>
        <input
          aria-label="Ask Questy anything…"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask Questy anything…"
          className="h-14 w-full bg-transparent font-bold outline-none placeholder:text-[#8e93a8]"
        />
        <button type="submit" aria-label="Send" disabled={!draft.trim() || thinking} className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full", draft.trim() && !thinking ? "bg-[#2745c7]" : "bg-[#202336]")}>
          <Send size={16} />
        </button>
      </form>

      {draft.trim() ? null : (
        <div className="mt-3 flex items-center gap-2">
          <AnimatePresence mode="wait" initial={false}>
            <motion.button
              key={SUGGESTIONS[suggestion].title}
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: "spring", stiffness: 439, damping: 33.5 }}
              onClick={() => send(SUGGESTIONS[suggestion].message)}
              className="h-11 flex-1 rounded-full border border-[#243056] bg-[rgb(14,22,52)] px-4 text-[14px] font-black"
            >
              {SUGGESTIONS[suggestion].title}
            </motion.button>
          </AnimatePresence>
          <button
            type="button"
            aria-label="Show another suggestion"
            onClick={() => setSuggestion((index) => (index + 1) % SUGGESTIONS.length)}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#243056] bg-[rgb(14,22,52)]"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      )}

      {notesOpen ? (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/45 px-5" onClick={() => setNotesOpen(false)}>
          <div className="max-h-[70vh] w-full max-w-[440px] overflow-y-auto rounded-[24px] bg-[rgb(14,22,52)] p-5" onClick={(event) => event.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[22px] font-black">Notifications</h2>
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
                  className="rounded-[16px] bg-white/10 px-3 py-3 text-left"
                >
                  <span className="block font-black">{note.title}</span>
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
                <h2 className="text-[32px] font-black">Chats</h2>
                <p className="text-[14px] font-semibold text-white/70">{chat.chats.length === 0 ? "Start with Questy" : `${chat.chats.length} with Questy`}</p>
              </div>
              <button type="button" aria-label="Close" onClick={() => setChatsOpen(false)} className="grid h-10 w-10 place-items-center"><X size={20} /></button>
            </div>
            <button type="button" onClick={startNewChat} className="w-full rounded-[18px] bg-[rgb(14,22,52)] px-4 py-4 text-left">
              <span className="block text-[16px] font-black">Start a new chat</span>
            </button>
            <input
              aria-label="Search chats"
              placeholder="Search chats"
              value={chatQuery}
              onChange={(event) => setChatQuery(event.target.value)}
              className="mt-3 h-12 w-full rounded-[16px] border border-[#243056] bg-transparent px-4 font-bold outline-none"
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
                  className="rounded-[18px] bg-[rgb(14,22,52)] px-4 py-3 text-left"
                >
                  <span className="block font-black">{item.title}</span>
                  <span className="mt-1 block truncate text-[13px] font-semibold text-white/60">{item.preview}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {openTool ? (
        <div className="fixed inset-0 z-40 grid place-items-end bg-black/45 px-4 pb-8 sm:place-items-center" onClick={() => setOpenTool(null)}>
          <div className="max-h-[78vh] w-full max-w-[560px] overflow-y-auto rounded-[28px] border border-[#243056] bg-[rgb(14,22,52)] p-5" onClick={(event) => event.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[22px] font-black">{TOOLS.find((tool) => tool.id === openTool)?.label}</h2>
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
  return (
    <section className="mb-3 max-h-80 overflow-y-auto rounded-[22px] border border-[#2a3568] bg-[rgb(16,22,48)] p-4 shadow-[0_16px_40px_rgba(0,0,0,0.35)]">
      <p className="text-[11px] font-black tracking-[0.16em] text-[#8ea0ff]">{prompt.category.toUpperCase()}</p>
      <div className="mt-3 flex flex-col gap-4">
        {questions.map((item, index) => (
          <div key={item.question}>
            <p className="text-[16px] font-black">{item.question}</p>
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

