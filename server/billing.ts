/**
 * Stripe billing over the REST API (no SDK needed). The secret key only ever
 * lives on the server: Vite dev middleware locally, Vercel functions in prod.
 */

export type PlanId = "daily" | "monthly" | "yearly";

export const PLANS: Record<PlanId, { amount: number; interval: "day" | "month" | "year"; label: string }> = {
  daily: { amount: 100, interval: "day", label: "StudentQuest Premium (daily)" },
  monthly: { amount: 399, interval: "month", label: "StudentQuest Premium (monthly)" },
  yearly: { amount: 3699, interval: "year", label: "StudentQuest Premium (yearly)" },
};

function form(params: Record<string, string | number | boolean | undefined>): string {
  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== "") body.append(key, String(value));
  return body.toString();
}

async function stripe<T>(key: string, path: string, method: "GET" | "POST", params?: Record<string, string | number | boolean | undefined>): Promise<T> {
  const query = method === "GET" && params ? `?${form(params)}` : "";
  const response = await fetch(`https://api.stripe.com/v1/${path}${query}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: method === "POST" && params ? form(params) : undefined,
  });
  const payload = (await response.json()) as T & { error?: { message?: string } };
  if (!response.ok) throw new Error(payload.error?.message || `stripe ${response.status}`);
  return payload;
}

function integrationId(): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  let suffix = "";
  for (let i = 0; i < 8; i += 1) suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `studentquest_web_${suffix}`;
}

/** Creates an in-page Checkout session. Card covers Apple Pay. Link is requested on its own. */
export async function createCheckout(key: string, input: { plan?: string; origin?: string; email?: string; userId?: string }): Promise<{ clientSecret: string }> {
  const plan = PLANS[input.plan as PlanId];
  if (!plan) throw new Error("Unknown plan");
  const origin = /^https?:\/\/[^/]+$/.test(input.origin ?? "") ? input.origin! : "https://studentquest.app";
  const base = {
    ui_mode: "form",
    mode: "subscription",
    "allowed_payment_method_types[0]": "card",
    "allowed_payment_method_types[1]": "link",
    "line_items[0][quantity]": 1,
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": plan.amount,
    "line_items[0][price_data][recurring][interval]": plan.interval,
    "line_items[0][price_data][product_data][name]": plan.label,
    "line_items[0][price_data][tax_behavior]": "exclusive",
    return_url: `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    allow_promotion_codes: true,
    billing_address_collection: "auto",
    customer_email: input.email?.includes("@") ? input.email : undefined,
    client_reference_id: input.userId,
    integration_identifier: integrationId(),
    "metadata[plan]": input.plan,
    "subscription_data[metadata][plan]": input.plan,
    "subscription_data[metadata][user_id]": input.userId,
  };
  const finish = async (params: Record<string, string | number | boolean | undefined>) => {
    const session = await stripe<{ client_secret?: string }>(key, "checkout/sessions", "POST", params);
    if (!session.client_secret) throw new Error("Checkout did not start");
    return { clientSecret: session.client_secret };
  };
  try {
    return await finish({ ...base, "automatic_tax[enabled]": true });
  } catch (error) {
    if (!(error instanceof Error) || !/tax/i.test(error.message)) throw error;
    return finish(base);
  }
}

/** Confirms a finished Checkout session server-side before the app unlocks Premium. */
export async function checkoutStatus(key: string, sessionId?: string): Promise<{ paid: boolean; plan: PlanId | null }> {
  if (!sessionId || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) throw new Error("Bad session");
  const session = await stripe<{ status?: string; payment_status?: string; metadata?: { plan?: string } }>(key, `checkout/sessions/${sessionId}`, "GET");
  const paid = session.status === "complete" && (session.payment_status === "paid" || session.payment_status === "no_payment_required");
  const plan = session.metadata?.plan && session.metadata.plan in PLANS ? (session.metadata.plan as PlanId) : null;
  return { paid, plan };
}

/** Launch waitlist: saves the lead as a Stripe customer tagged for the 20% launch offer. */
export async function addLaunchLead(
  key: string,
  input: { name?: string; phone?: string },
  db?: { supabaseUrl: string; serviceKey: string },
): Promise<{ ok: true }> {
  const name = (input.name ?? "").trim().slice(0, 80);
  const phone = (input.phone ?? "").replace(/[^\d+]/g, "").slice(0, 16);
  if (name.length < 2 || phone.replace(/\D/g, "").length < 7) throw new Error("Bad lead");
  if (db?.supabaseUrl && db.serviceKey) {
    const response = await fetch(`${db.supabaseUrl}/rest/v1/launch_waitlist?on_conflict=phone`, {
      method: "POST",
      headers: {
        apikey: db.serviceKey,
        Authorization: `Bearer ${db.serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "resolution=ignore-duplicates,return=minimal",
      },
      body: JSON.stringify({ name, phone }),
    });
    if (response.ok) return { ok: true };
  }
  await stripe(key, "customers", "POST", { name, phone, "metadata[source]": "launch_waitlist", "metadata[offer]": "20_percent_launch" });
  return { ok: true };
}
