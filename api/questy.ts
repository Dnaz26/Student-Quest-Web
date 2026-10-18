import type { IncomingMessage, ServerResponse } from "node:http";
import { completeQuesty } from "../server/questyReply.js";

export const config = { maxDuration: 60 };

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
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Questy did not answer" }));
    return;
  }
  const openai = process.env.OPENAI_API_KEY || "";
  const deepseek = process.env.DEEPSEEK_API_KEY || "";
  if (!openai && !deepseek) {
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "ChatGPT is not configured" }));
    return;
  }
  try {
    const raw = await readBody(req);
    const body = raw ? (JSON.parse(raw) as { text?: string; history?: { role?: string; text?: string }[]; profile?: unknown }) : {};
    const reply = await completeQuesty({ openai, deepseek }, body);
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(reply));
  } catch {
    res.statusCode = 502;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Questy did not answer" }));
  }
}
