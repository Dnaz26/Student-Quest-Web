import type { IncomingMessage, ServerResponse } from "node:http";
import { handleStripeWebhook } from "../../server/billingWebhook.js";

// Stripe signs the exact raw bytes, so body parsing must stay off.
export const config = { api: { bodyParser: false } };

function rawBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader("Content-Type", "application/json");
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: "POST only" }));
    return;
  }
  const [status, json] = await handleStripeWebhook(
    {
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
      supabaseUrl: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "",
      serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
    },
    await rawBody(req),
    String(req.headers["stripe-signature"] ?? ""),
  );
  res.statusCode = status;
  res.end(JSON.stringify(json));
}
