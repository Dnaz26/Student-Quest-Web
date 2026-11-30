import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Lock, Sparkles, X } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { useOnboarding } from "@/onboarding/store";
import type { BillingCycle } from "@/onboarding/types";
import { cn } from "@/lib/utils";

const OPEN_EVENT = "sq:paywall";

export const PLANS: { id: BillingCycle; price: string; per: string; note: string }[] = [
  { id: "daily", price: "$1", per: "/ day", note: "Try it for a day" },
  { id: "monthly", price: "$3.99", per: "/ month", note: "Most flexible" },
  { id: "yearly", price: "$36.99", per: "/ year", note: "Save 23%" },
];

const PERKS = [
  "Update your metrics anytime, by chat or by hand",
  "Unlimited Questy counseling",
  "Every school in Discover, with live odds",
  "Weekly strategy check-ins",
];

/** Opens the paywall from anywhere. `reason` is the line Questy leads with. */
export function openPaywall(reason?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: reason }));
}

export function useIsPremium(): boolean {
  const { profile } = useOnboarding();
  return profile.pro || profile.promoWolves;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`/api/billing/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(json.error || "Payment service unavailable");
  return json;
}

export function submitLaunchLead(name: string, phone: string) {
  return post<{ ok: true }>("lead", { name, phone });
}

// Stripe Payment Links (hosted checkout: card, Apple Pay, Link), one per plan.
const PAYMENT_LINKS: Record<BillingCycle, string> = {
  daily: "https://buy.stripe.com/14AdRb3ZfaWq91gewAabK00",
  monthly: "https://buy.stripe.com/4gM3cx0N33tY91g9cgabK02",
  yearly: "https://buy.stripe.com/aFa7sN2Vbd4y3GWfAEabK01",
};

async function startCheckout(plan: BillingCycle) {
  const { data } = await getSupabase().auth.getUser();
  const url = new URL(PAYMENT_LINKS[plan]);
  if (data.user?.id) url.searchParams.set("client_reference_id", data.user.id);
  if (data.user?.email) url.searchParams.set("prefilled_email", data.user.email);
  window.location.href = url.toString();
}

/** Global paywall sheet. Mounted once at the app root. */
export function Paywall() {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string | undefined>();
  const [plan, setPlan] = useState<BillingCycle>("yearly");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onOpen = (event: Event) => {
      setReason((event as CustomEvent<string | undefined>).detail);
      setError("");
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      const index = ["1", "2", "3"].indexOf(event.key);
      if (index >= 0) setPlan(PLANS[index].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  async function buy() {
    setBusy(true);
    setError("");
    try {
      await startCheckout(plan);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Checkout could not start.");
      setBusy(false);
    }
  }

  return (
    <div className="sheet-backdrop fixed inset-0 z-[80] grid place-items-center overflow-y-auto px-4 py-8" role="dialog" aria-modal="true" aria-label="Go Premium" onClick={() => setOpen(false)}>
      <div className="pay-card screen-in relative w-full max-w-[460px] rounded-[30px] p-6 sm:p-8" onClick={(event) => event.stopPropagation()}>
        <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-[var(--ink-3)] hover:text-[var(--ink)]">
          <X size={17} />
        </button>
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent-c)]">
          <Sparkles size={13} /> StudentQuest Premium
        </p>
        <h2 className="mt-3 text-[30px] leading-[1.05] tracking-[-0.03em] text-[var(--ink)]">{reason ?? "Unlock the full counselor."}</h2>

        <ul className="mt-5 space-y-2.5">
          {PERKS.map((perk) => (
            <li key={perk} className="flex items-start gap-3 text-[14px] text-[var(--ink-2)]">
              <Check size={16} className="mt-0.5 shrink-0 text-[var(--accent-c)]" />
              {perk}
            </li>
          ))}
        </ul>

        <div className="mt-6 grid gap-2.5" role="radiogroup" aria-label="Plan">
          {PLANS.map((item, index) => {
            const on = plan === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  setPlan(item.id);
                }}
                className={cn("plan-row flex items-center gap-4 rounded-[18px] px-4 py-3.5 text-left", on && "plan-row-on")}
              >
                <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full border", on ? "border-transparent bg-[var(--accent-a)]" : "border-white/25")}>
                  {on ? <span className="h-2 w-2 rounded-full bg-white" /> : null}
                </span>
                <span className="flex-1">
                  <span className="block text-[15px] font-semibold capitalize text-[var(--ink)]">{item.id}</span>
                  <span className="block text-[12px] text-[var(--ink-3)]">{item.note}</span>
                </span>
                <span className="text-right">
                  <span className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)]" style={{ fontFamily: "var(--display)" }}>{item.price}</span>
                  <span className="ml-1 text-[12px] text-[var(--ink-3)]">{item.per}</span>
                </span>
                <span className="kbd hidden sm:inline">{index + 1}</span>
              </button>
            );
          })}
        </div>

        {error ? <p className="mt-4 text-center text-[13px] text-[#ffb4c0]">{error}</p> : null}

        <button type="button" onClick={() => void buy()} disabled={busy} className="btn btn-blue mt-6 h-14 w-full text-[16px] disabled:opacity-60">
          {busy ? "Opening secure checkout…" : `Continue · ${PLANS.find((item) => item.id === plan)?.price}`}
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11.5px] text-[var(--ink-3)]">
          <Lock size={11} /> Card, Link, and Apple Pay · cancel anytime
        </p>
      </div>
    </div>
  );
}

/** Wraps a premium-only area: free users see a locked preview and the paywall. */
export function PremiumGate({ children, reason }: { children: ReactNode; reason: string }) {
  const premium = useIsPremium();
  if (premium) return <>{children}</>;
  return (
    <div className="relative">
      <div className="pointer-events-none select-none opacity-40 blur-[6px]" aria-hidden>
        {children}
      </div>
      <div className="absolute inset-0 grid place-items-start justify-center pt-24">
        <div className="pay-card w-[min(92vw,420px)] rounded-[28px] p-6 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[var(--accent-a)]/20 text-[var(--accent-c)]">
            <Lock size={20} />
          </span>
          <h3 className="mt-4 text-[22px] tracking-[-0.02em] text-[var(--ink)]">{reason}</h3>
          <p className="mt-2 text-[14px] text-[var(--ink-3)]">From $1 a day, $3.99 a month, or $36.99 a year.</p>
          <button type="button" onClick={() => openPaywall(reason)} className="btn-blue mt-5 h-12 w-full rounded-full text-[15px] font-semibold">
            Go Premium
          </button>
        </div>
      </div>
    </div>
  );
}

/** After Stripe redirects back, confirm the session server-side and unlock Premium. */
export function CheckoutReturn() {
  const { hydrated, update } = useOnboarding();
  const ran = useRef(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!hydrated || ran.current) return;
    const params = new URLSearchParams(window.location.search);
    const state = params.get("checkout");
    if (!state) return;
    ran.current = true;
    window.history.replaceState(null, "", window.location.pathname);
    if (state !== "success") {
      setToast("Checkout cancelled. You were not charged.");
      return;
    }
    void post<{ paid: boolean; plan: BillingCycle | null }>("status", { sessionId: params.get("session_id") ?? "" })
      .then((result) => {
        if (!result.paid) {
          setToast("Payment is still processing. Premium unlocks once it clears.");
          return;
        }
        const patch = { pro: true, billingCycle: result.plan, memberSince: new Date().toISOString(), renewalCancelled: false, downgradeAt: null };
        update(patch);
        setToast("Welcome to Premium. Everything is unlocked.");
      })
      .catch(() => setToast("We could not confirm the payment yet. Refresh in a minute."));
  }, [hydrated, update]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return toast ? (
    <div className="pay-card fixed left-1/2 top-5 z-[90] -translate-x-1/2 rounded-full px-5 py-3 text-[13.5px] text-[var(--ink)]" role="status">
      {toast}
    </div>
  ) : null;
}
