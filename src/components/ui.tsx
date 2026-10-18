import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useOnboarding } from "@/onboarding/store";

export function EstimateNote({ className }: { className?: string }) {
  return <p className={cn("text-[12px] font-semibold text-white/60", className)}>Model estimate, not a guaranteed result</p>;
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

function SpeechBubble({ text }: { text: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    if (!text) return undefined;
    let shown = 0;
    const timer = window.setInterval(() => {
      shown += 1;
      setCount(shown);
      if (shown >= text.length) window.clearInterval(timer);
    }, 18);
    return () => window.clearInterval(timer);
  }, [text]);

  const done = count >= text.length;

  return (
    <div className="bubble mx-auto mt-1 w-full max-w-[440px] whitespace-pre-line" aria-label={text}>
      {text.slice(0, count)}
      {done ? null : <span className="stream-caret" aria-hidden="true" />}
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
  const { back, t } = useOnboarding();
  const rocketSize = rocket === "lg" ? 214 : rocket === "sm" ? 132 : 156;

  return (
    <div className="app-bg relative flex min-h-dvh flex-col">
      {header !== "none" && (
        <div className="mx-auto flex w-full max-w-[1180px] items-center gap-3 px-6 pt-5 md:px-10">
          <button
            type="button"
            aria-label={t("Back")}
            onClick={back}
            className="grid h-11 w-11 place-items-center text-white"
          >
            <ArrowLeft size={26} strokeWidth={2.4} />
          </button>
          {header === "progress" && (
            <div
              className="h-2 flex-1 overflow-hidden rounded-full bg-[#343855]"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
            >
              <div
                className="h-full rounded-full bg-[#2745C7] transition-[width] duration-500"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          )}
        </div>
      )}
      <div className="mx-auto grid w-full max-w-[1180px] flex-1 content-start gap-8 px-6 py-6 sm:grid-cols-[minmax(220px,320px)_minmax(0,1fr)] sm:items-start sm:px-8 sm:py-8">
        <aside className="flex flex-col items-center sm:sticky sm:top-8">
          {bubble ? <SpeechBubble text={bubble} /> : null}
          {rocket !== "none" ? (
            <div className="relative mt-4 flex justify-center">
              <div className="absolute top-8 h-28 w-28 rounded-full bg-[#3a2c86]/45 blur-2xl" />
              <Questy size={rocketSize} />
            </div>
          ) : null}
        </aside>
        <div className="flex min-w-0 flex-col">
          {children ? <div className="w-full">{children}</div> : null}
          {footer ? <div className="mt-8 w-full max-w-[560px]">{footer}</div> : null}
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

