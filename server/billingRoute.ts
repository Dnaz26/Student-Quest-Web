import { addLaunchLead, checkoutStatus, createCheckout } from "./billing.js";

/** Routes /api/billing/* bodies to Stripe. Returns [status, json]. */
export async function billingRoute(
  key: string,
  action: string,
  body: Record<string, string | undefined>,
  db?: { supabaseUrl: string; serviceKey: string },
): Promise<[number, unknown]> {
  if (!key) return [503, { error: "Payments are not configured yet." }];
  try {
    if (action === "checkout") return [200, await createCheckout(key, body)];
    if (action === "status") return [200, await checkoutStatus(key, body.sessionId)];
    if (action === "lead") return [200, await addLaunchLead(key, body, db)];
    return [404, { error: "Not found" }];
  } catch (error) {
    return [400, { error: error instanceof Error ? error.message : "Payment request failed" }];
  }
}
