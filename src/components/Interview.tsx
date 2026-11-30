import { useEffect, useRef, useState } from "react";
import { ArrowUp, RotateCcw } from "lucide-react";
import { Questy } from "@/components/ui";
import { cn } from "@/lib/utils";

export type InterviewQuestion = {
  id: string;
  ask: string;
  /** Quick answers. The student can always type their own instead. */
  options: string[];
  placeholder?: string;
};

export type InterviewAnswers = Record<string, string>;

/**
 * Questy interviews the student one question at a time, like a counselor:
 * the question streams in, the student taps a quick answer (or presses 1–9)
 * or types their own, and the exchange stays visible as a transcript.
 */
export function Interview({
  questions,
  initial,
  onComplete,
  onChange,
}: {
  questions: InterviewQuestion[];
  initial?: InterviewAnswers;
  onComplete: (answers: InterviewAnswers) => void;
  onChange?: (answers: InterviewAnswers) => void;
}) {
  const [answers, setAnswers] = useState<InterviewAnswers>(() => initial ?? {});
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const step = questions.findIndex((question) => !answers[question.id]?.trim());
  const current = step >= 0 ? questions[step] : null;
  const done = !current;
  const completedOnce = useRef(false);

  const currentId = current?.id;

  // Questy "types" each new question for a beat before it appears.
  useEffect(() => {
    if (!currentId) return undefined;
    setTyping(true);
    const timer = window.setTimeout(() => setTyping(false), 650);
    return () => window.clearTimeout(timer);
  }, [currentId]);

  useEffect(() => {
    if (!typing) inputRef.current?.focus({ preventScroll: true });
    endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [typing, step]);

  useEffect(() => {
    if (done && !completedOnce.current) {
      completedOnce.current = true;
      onComplete(answers);
    }
    if (!done) completedOnce.current = false;
  }, [done, answers, onComplete]);

  function answer(value: string) {
    const text = value.trim();
    if (!current || !text) return;
    const next = { ...answers, [current.id]: text };
    setAnswers(next);
    onChange?.(next);
    setDraft("");
  }

  function redo(id: string) {
    const index = questions.findIndex((question) => question.id === id);
    const next = Object.fromEntries(Object.entries(answers).filter(([key]) => questions.findIndex((question) => question.id === key) < index));
    setAnswers(next);
    onChange?.(next);
  }

  return (
    <div className="flex flex-col gap-4">
      {questions.map((question, index) => {
        const reply = answers[question.id];
        if (index > (step < 0 ? questions.length : step)) return null;
        const live = index === step;
        return (
          <div key={question.id} className="flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <span className="agent-orb relative mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full">
                <Questy size={24} bounce={false} />
              </span>
              <div className="interview-q min-w-0 flex-1">
                {live && typing ? (
                  <span className="thinking-dots py-2" aria-label="Questy is typing">
                    <i />
                    <i />
                    <i />
                  </span>
                ) : (
                  <p className="log-in text-[17px] font-medium leading-snug text-[var(--ink)]">{question.ask}</p>
                )}
              </div>
            </div>
            {reply ? (
              <div className="flex justify-end">
                <button type="button" onClick={() => redo(question.id)} className="interview-a group" title="Change this answer">
                  {reply}
                  <RotateCcw size={12} className="opacity-0 transition-opacity group-hover:opacity-70" />
                </button>
              </div>
            ) : null}
            {live && !typing ? (
              <div className="log-in flex flex-col gap-3 pl-12">
                <div className="flex flex-wrap gap-2">
                  {question.options.map((option, position) => (
                    <button key={option} type="button" data-option onClick={() => answer(option)} className="reply-chip">
                      <span className="reply-key">{position + 1}</span>
                      {option}
                    </button>
                  ))}
                </div>
                <form
                  className="field h-[52px]"
                  onSubmit={(event) => {
                    event.preventDefault();
                    answer(draft);
                  }}
                >
                  <input
                    ref={inputRef}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      // With an empty box, 1–9 picks a quick answer instead of typing a digit.
                      const option = /^[1-9]$/.test(event.key) && !draft ? question.options[Number(event.key) - 1] : undefined;
                      if (option) {
                        event.preventDefault();
                        answer(option);
                      }
                    }}
                    placeholder={question.placeholder ?? "Or type your own answer…"}
                    aria-label={question.ask}
                  />
                  <button
                    type="submit"
                    aria-label="Send answer"
                    disabled={!draft.trim()}
                    className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full transition", draft.trim() ? "bg-[var(--accent-a)] text-white" : "text-[var(--ink-3)]")}
                  >
                    <ArrowUp size={16} />
                  </button>
                </form>
              </div>
            ) : null}
          </div>
        );
      })}
      {done ? (
        <p className="log-in flex items-center gap-2 pl-12 text-[13px] text-[var(--accent-c)]">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-[var(--accent-c)]/15 text-[10px]">✓</span>
          Got it — added to your application.
        </p>
      ) : null}
      <div ref={endRef} />
    </div>
  );
}
