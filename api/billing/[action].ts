import type { IncomingMessage, ServerResponse } from "node:http";
import { billingRoute } from "../../server/billingRoute.js";

function readBody(req: IncomingMessage): Promise<string> {
  const preset = (req as IncomingMessage & { body?: unknown }).body;
  if (typeof preset === "string") return Promise.resolve(preset);
  if (preset && typeof preset === "object") return Promise.resolve(JSON.stringify(preset));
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
  const action = (req.url ?? "").split("?")[0].split("/").pop() ?? "";
  let body: Record<string, string | undefined> = {};
  try {
    const raw = await readBody(req);
    body = raw ? JSON.parse(raw) : {};
  } catch {
    // fall through with an empty body
  }
  const [status, json] = await billingRoute(process.env.STRIPE_SECRET_KEY || "", action, body, {
    supabaseUrl: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "",
    serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  });
  res.statusCode = status;
  res.end(JSON.stringify(json));
}
