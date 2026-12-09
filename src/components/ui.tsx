import { ADMISSION_LABEL } from "@/lib/admission";
import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useOnboarding } from "@/onboarding/store";
import { ApplicationPreview } from "@/components/ApplicationPreview";
import type { Profile } from "@/onboarding/types";

export function EstimateNote({ className }: { className?: string }) {
  return <p className={cn("text-[12px] font-semibold text-white/60", className)}>{ADMISSION_LABEL}</p>;
}

export function Questy({ size, bounce = true }: { size: number; bounce?: boolean }) {
  return (
    <img
      src="/questy.png"
      alt="Questy"
      width={size}
      height={size}
      draggable={false}
      className={cn("relative z-[1] h-auto select-none", bounce && "questy-bounce")}
      style={{ width: size }}
    />
  );
}

/** Render the whole question immediately, with a short entrance transition. */
function SpeechBubble({ text }: { text: string }) {
  return <div key={text} className="bubble onboarding-question w-full whitespace-pre-line">{text}</div>;
}

const STEP_ORDER = [
  "signup",
  "discovery",
  "gender",
  "grade",
  "demographics",
  "dream",
  "major",
  "classes",
  "ap-courses",
  "scores",
  "recommendations",
  "activities",
  "activity-lines",
  "activity-detail",
  "improvement",
] as const;

const STEP_SECTION: Record<string, string> = {
  signup: "Account",
  discovery: "About you",
  gender: "About you",
  grade: "About you",
  demographics: "Background",
  dream: "Goals",
  major: "Goals",
  classes: "Academics",
  "ap-courses": "AP Courses",
  scores: "Academics",
  recommendations: "Recommenders",
  activities: "Activities",
  "activity-lines": "Activities",
  "activity-detail": "Activities",
  improvement: "Growth",
  finale: "Growth",
};

/** What Questy has written into the application so far, newest last. */
function agentLog(profile: Profile): string[] {
  const log: string[] = [];
  const name = profile.name.trim() || profile.firstName.trim();
  if (name) log.push(`Added ${name.split(" ")[0]} to your application`);
  if (profile.grade) log.push(`Set grade to ${profile.grade}`);
  if (profile.school.trim()) log.push(`Linked ${profile.school.trim()}`);
  if (profile.dreamSchool) log.push(`Targeting ${profile.dreamSchool}`);
  if (profile.major) log.push(`Major set to ${profile.major}`);
  const classes = profile.classes.filter((slot) => slot.name.trim()).length;
  if (classes) log.push(`Logged ${classes} class${classes === 1 ? "" : "es"}`);
  if (profile.sat.trim()) log.push(`Recorded SAT ${profile.sat.trim()}`);
  if (profile.act.trim()) log.push(`Recorded ACT ${profile.act.trim()}`);
  const activities = Object.values(profile.activities ?? {}).flat().filter((item) => item.trim()).length;
  if (activities) log.push(`Captured ${activities} activit${activities === 1 ? "y" : "ies"}`);
  return log.slice(-3);
}

/** Questy sits on top: avatar with halo, live status, the spoken line, then what it just did. */
function AgentPanel({ bubble, rocketSize, showRocket }: { bubble?: string; rocketSize: number; showRocket: boolean }) {
  const { profile } = useOnboarding();
  const log = agentLog(profile);
  return (
    <div className="flex w-full flex-col items-center text-center">
      {bubble ? (
        <div className="mt-3 w-full">
          <SpeechBubble text={bubble} />
        </div>
      ) : null}
      <div className="agent-halo relative mt-2 grid place-items-center">
        <Questy size={showRocket ? rocketSize : Math.round(rocketSize * 0.8)} bounce={false} />
      </div>
      {log.length ? (
        <ul className="mt-4 flex flex-wrap justify-center gap-2">
          {log.map((line, index) => (
            <li
              key={line}
              className={cn(
                "glass flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5 text-[12px]",
                index === log.length - 1 ? "log-in text-[var(--ink)]" : "text-[var(--ink-3)]",
              )}
            >
              <span className="grid h-5 w-5 place-items-center rounded-full bg-[var(--accent-c)]/20 text-[10px] text-[var(--accent-c)]">✓</span>
              {line}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function Screen({
  header = "none",
  progress = 0,
  bubble,
  rocket = "md",
  footer,
  overlay,
  children,
}: {
  header?: "none" | "back" | "progress";
  progress?: number;
  bubble?: string;
  rocket?: "lg" | "md" | "sm" | "none";
  footer?: ReactNode;
  overlay?: ReactNode;
  children?: ReactNode;
}) {
  const { back, t, frame } = useOnboarding();
  const rocketSize = rocket === "lg" ? 220 : rocket === "sm" ? 170 : 196;
  const footerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const stepIndex = STEP_ORDER.indexOf(frame.step as (typeof STEP_ORDER)[number]);
  const section = STEP_SECTION[frame.step];
  const percent = frame.step === "finale" ? 100 : Math.round(Math.max(0, Math.min(1, stepIndex >= 0 ? (stepIndex + 1) / STEP_ORDER.length : progress)) * 100);

  // Enter = continue. Typing-first: no need to reach for the mouse.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      // 1–9 = pick that choice on screen.
      if (!typing && !event.metaKey && !event.ctrlKey && !event.altKey && /^[1-9]$/.test(event.key)) {
        const option = contentRef.current?.querySelectorAll<HTMLButtonElement>(".option-row, [data-option]")[Number(event.key) - 1];
        if (option && !document.querySelector("[role=dialog]")) {
          event.preventDefault();
          option.click();
          option.focus({ preventScroll: true });
        }
        return;
      }
      if (event.key !== "Enter" || event.defaultPrevented || event.shiftKey || event.isComposing) return;
      if (target && (target.tagName === "TEXTAREA" || target.tagName === "BUTTON" || target.closest("form") || target.closest("[role=dialog]"))) return;
      const primary = footerRef.current?.querySelector<HTMLButtonElement>("button.btn-blue:not(:disabled)");
      if (!primary) return;
      event.preventDefault();
      primary.click();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="app-bg sq-onboarding relative flex min-h-dvh flex-col">
      {header !== "none" && (
        <div className="relative mx-auto flex w-full max-w-[1180px] items-center gap-4 px-5 pb-3 pt-[max(16px,env(safe-area-inset-top))] sm:px-8">
          <button type="button" aria-label={t("Back")} onClick={back} className="glass grid h-11 w-11 shrink-0 place-items-center rounded-full">
            <ArrowLeft size={18} strokeWidth={1.75} />
          </button>
          <div className="min-w-0 flex-1">
            {section ? (
              <p className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white">
                <span>{t(section)}</span>
                {header === "progress" ? <span className="ml-auto text-white">{percent}%</span> : null}
              </p>
            ) : null}
            {header === "progress" && (
              <div
                className="h-2 overflow-hidden rounded-full bg-white/10"
                role="progressbar"
                aria-label="Onboarding progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
              >
                <div className="h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${percent}%`, background: "linear-gradient(90deg, #2455ff 0%, #7040ff 60%, #a020ff 100%)" }} />
              </div>
            )}
          </div>
          <ApplicationPreview />
        </div>
      )}
      <div className="mx-auto flex w-full max-w-[660px] flex-1 flex-col items-stretch gap-4 px-5 pb-10 pt-2 sm:pt-4">
        <section className="agent-in">
          <AgentPanel bubble={bubble} rocketSize={rocketSize} showRocket={rocket !== "none"} />
        </section>
        <div className="stage-in flex min-w-0 flex-col">
          {children ? (
            <div ref={contentRef} className="stage opt-scope w-full rounded-[32px] p-5 sm:p-8">
              {children}
            </div>
          ) : null}
          {footer ? (
            <div ref={footerRef} className="mt-4 w-full">
              {footer}
            </div>
          ) : null}
        </div>
      </div>
      {overlay}
    </div>
  );
}

export function ActionButton({
  children,
  enabled = true,
  variant = "blue",
  onClick,
  type = "button",
}: {
  children: ReactNode;
  enabled?: boolean;
  variant?: "blue" | "white";
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      disabled={!enabled}
      onClick={onClick}
      className={cn("btn", enabled ? (variant === "white" ? "btn-white" : "btn-blue") : "btn-disabled")}
    >
      {children}
    </button>
  );
}

export function OptionRow({
  selected,
  onClick,
  icon,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={cn("option-row", selected && "option-row-on")}>
      <span className="grid w-8 shrink-0 place-items-center">{icon}</span>
      <span>{label}</span>
    </button>
  );
}

export function Chip({
  selected,
  onClick,
  children,
  fit = false,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  fit?: boolean;
}) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={cn("chip", fit && "chip-fit", selected && "chip-on")}>
      {children}
    </button>
  );
}

export function Toggle({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cn("toggle", on && "toggle-on")}>
      <span className="toggle-knob" />
    </button>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  icon = true,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon?: boolean;
  id?: string;
}) {
  return (
    <label className="field">
      {icon ? <Search size={18} className="shrink-0 text-[#b7bdd2]" /> : null}
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="placeholder:text-[#8E93A8]"
      />
    </label>
  );
}

export function Range({
  value,
  min,
  max,
  onChange,
  label,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
}) {
  const percent = ((value - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      aria-label={label}
      onChange={(event) => onChange(Number(event.target.value))}
      className="sq-range"
      style={{ ["--p" as string]: `${percent}%` }}
    />
  );
}

