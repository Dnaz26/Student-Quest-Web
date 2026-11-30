import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Stripe webhook: the source of truth for Premium. Each subscription event is
 * written to the public.subscriptions table with the Supabase service
 * role, which the browser cannot do. The app reads Premium from that row.
 */

type Env = { webhookSecret: string; supabaseUrl: string; serviceKey: string };

export function verifyStripeSignature(payload: string, header: string, secret: string, now = Date.now()): boolean {
  const parts = Object.fromEntries(header.split(",").map((part) => part.split("=") as [string, string]));
  const timestamp = Number(parts.t);
  const signatures = header.split(",").filter((part) => part.startsWith("v1=")).map((part) => part.slice(3));
  if (!timestamp || !signatures.length) return false;
  if (Math.abs(now / 1000 - timestamp) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  return signatures.some((signature) => {
    const a = Buffer.from(signature, "hex");
    const b = Buffer.from(expected, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  });
}

type Subscription = {
  id?: string;
  status?: string;
  cancel_at_period_end?: boolean;
  current_period_end?: number;
  items?: { data?: { current_period_end?: number }[] };
  metadata?: { plan?: string; user_id?: string };
  customer?: string;
  start_date?: number;
};

export async function handleStripeWebhook(env: Env, payload: string, signature: string): Promise<[number, unknown]> {
  if (!env.webhookSecret || !env.serviceKey || !env.supabaseUrl) return [503, { error: "Webhook not configured" }];
  if (!verifyStripeSignature(payload, signature, env.webhookSecret)) return [400, { error: "Bad signature" }];
  const event = JSON.parse(payload) as { type?: string; data?: { object?: Subscription } };
  if (!event.type?.startsWith("customer.subscription.")) return [200, { ignored: event.type }];
  const sub = event.data?.object ?? {};
  const userId = sub.metadata?.user_id;
  if (!userId) return [200, { ignored: "no user" }];
  const periodEnd = sub.current_period_end ?? sub.items?.data?.[0]?.current_period_end;
  const active = event.type !== "customer.subscription.deleted" && (sub.status === "active" || sub.status === "trialing");
  const row = {
    user_id: userId,
    stripe_customer_id: sub.customer ?? null,
    stripe_subscription_id: sub.id ?? null,
    plan: ["daily", "monthly", "yearly"].includes(sub.metadata?.plan ?? "") ? sub.metadata?.plan : null,
    status: sub.status ?? "",
    active,
    cancel_at_period_end: sub.cancel_at_period_end === true,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    member_since: sub.start_date ? new Date(sub.start_date * 1000).toISOString() : null,
  };
  const response = await fetch(`${env.supabaseUrl}/rest/v1/subscriptions?on_conflict=user_id`, {
    method: "POST",
    headers: {
      apikey: env.serviceKey,
      Authorization: `Bearer ${env.serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(row),
  });
  if (!response.ok) return [500, { error: `supabase ${response.status}` }];
  return [200, { ok: true }];
}
