import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import { submitLaunchLead } from "@/components/Paywall";
import { digits, formatPhone } from "@/lib/utils";

// Launch date: two weeks from Nov 25, 2026. Change this when the date moves.
const LAUNCH_AT = new Date("2026-12-09T09:00:00-08:00").getTime();

function useCountdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const left = Math.max(0, LAUNCH_AT - now);
  const d = Math.floor(left / 86_400_000);
  const h = Math.floor((left / 3_600_000) % 24);
  const m = Math.floor((left / 60_000) % 60);
  const s = Math.floor((left / 1000) % 60);
  return [
    [d, "days"],
    [h, "hrs"],
    [m, "min"],
    [s, "sec"],
  ] as const;
}

/** Counts 0 → target with an ease-out, once, on mount. */
function useCountUp(target: number, duration = 1100) {
  const [value, setValue] = useState(() => (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? target : 0));
  useEffect(() => {
    if (value === target) return undefined;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // Runs once; value only seeds the reduced-motion shortcut.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);
  return value;
}

/** Launch promo on the welcome screen: a big 20% offer plus a name + phone waitlist. */
export function LaunchOffer() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const ready = name.trim().length >= 2 && phone.length >= 10;
  const countdown = useCountdown();
  const count = useCountUp(20);
  const tiltRef = useRef<HTMLDivElement>(null);

  function onTilt(event: ReactPointerEvent<HTMLDivElement>) {
    const el = tiltRef.current;
    if (!el || event.pointerType !== "mouse") return;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    el.style.setProperty("--tx", `${(-y * 8).toFixed(2)}deg`);
    el.style.setProperty("--ty", `${(x * 10).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
  }

  function resetTilt() {
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty("--tx", "0deg");
    el.style.setProperty("--ty", "0deg");
  }

  async function submit() {
    if (!ready || state === "sending") return;
    setState("sending");
    try {
      await submitLaunchLead(name.trim(), `+1${phone}`);
      setState("done");
    } catch {
      setState("error");
    }
  }

  return (
    <div ref={tiltRef} onPointerMove={onTilt} onPointerLeave={resetTilt} className="offer-v2 offer-3d relative w-full overflow-hidden rounded-[32px] p-[1px] text-left">
      <div className="offer-v2-inner relative overflow-hidden rounded-[31px] px-6 pb-6 pt-6">
        <span className="offer-glare" aria-hidden />
        <span className="offer-v2-aurora" aria-hidden />
        <span className="offer-v2-grid" aria-hidden />

        <div className="relative flex items-center justify-between">
          <p className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#bcd3ff]">
            <span className="offer-live-dot" /> Early access
          </p>
          <p className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10.5px] font-medium tracking-[0.12em] text-white/70">LAUNCH DROP</p>
        </div>

        <div className="relative mt-3 flex items-start">
          <span className="offer-v2-num" data-text={String(count)}>{count}</span>
          <span className="ml-1 mt-3 flex flex-col leading-none">
            <span className="offer-v2-pct">%</span>
            <span className="mt-2 text-[15px] font-semibold uppercase tracking-[0.2em] text-white/90">off</span>
          </span>
        </div>
        <p className="relative -mt-1 text-[17px] font-medium tracking-[-0.01em] text-white">Premium, the day we launch.</p>

        <div className="relative mt-5 grid grid-cols-4 gap-2">
          {countdown.map(([value, label]) => (
            <div key={label} className="offer-tick rounded-[14px] py-2.5 text-center">
              <span className="block text-[22px] font-semibold tabular-nums leading-none tracking-[-0.03em] text-white" style={{ fontFamily: "var(--display)" }}>
                {String(value).padStart(2, "0")}
              </span>
              <span className="mt-1 block text-[9.5px] uppercase tracking-[0.2em] text-white/50">{label}</span>
            </div>
          ))}
        </div>

        {state === "done" ? (
          <div className="offer-done relative mt-5 flex items-center gap-3 rounded-[18px] px-4 py-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[#1f4fd8]">
              <Check size={18} strokeWidth={2.5} />
            </span>
            <span className="text-[14.5px] leading-snug text-white">
              You&apos;re locked in, {name.trim().split(" ")[0]}. Your 20% code lands by text on launch day.
            </span>
          </div>
        ) : (
          <form
            className="relative mt-5 flex flex-col gap-2.5"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input className="offer-input" value={name} onChange={(event) => setName(event.target.value)} placeholder="First name" autoComplete="given-name" aria-label="Your name" />
              <input
                className="offer-input"
                value={phone ? formatPhone(phone) : ""}
                onChange={(event) => setPhone(digits(event.target.value, 10))}
                placeholder="Phone number"
                inputMode="tel"
                autoComplete="tel-national"
                aria-label="Phone number"
              />
            </div>
            <button type="submit" disabled={!ready || state === "sending"} className="offer-cta group">
              {state === "sending" ? "Locking it in…" : "Claim my 20% off"}
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
            </button>
            {state === "error" ? <p className="text-center text-[12.5px] text-[#ffc2cc]">That didn&apos;t go through. Check the number and try again.</p> : null}
            <p className="text-center text-[11px] text-white/45">One text on launch day. No spam.</p>
          </form>
        )}
      </div>
    </div>
  );
}
