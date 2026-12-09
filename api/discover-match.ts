import type { IncomingMessage, ServerResponse } from "node:http";
import { semanticMatch } from "../server/semanticMatch.js";
/** Staged endpoint. Disabled until the reviewed catalog and server credentials are ready. */
export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.statusCode = 405; res.end('{}'); return; }
  if (process.env.SEMANTIC_MATCH_ENABLED !== "true") { res.statusCode = 503; res.end('{"available":false}'); return; }
  try {
    let body = req.body;
    if (body === undefined) {
      let raw = "";
      for await (const chunk of req) {
        raw += chunk.toString();
        if (Buffer.byteLength(raw) > 524288) { res.statusCode = 413; res.end('{}'); return; }
      }
      body = JSON.parse(raw);
    }
    if (Buffer.byteLength(JSON.stringify(body)) > 524288) { res.statusCode = 413; res.end('{}'); return; }
    const result = await semanticMatch({ enabled: true, openai: process.env.OPENAI_API_KEY ?? "", catalog: process.env.VITE_SUPABASE_ANON_KEY ?? "" }, req.headers.authorization ?? "", body);
    res.statusCode = result.status;
    res.end(JSON.stringify(result.body));
  } catch { res.statusCode = 503; res.end('{"available":false}'); }
}
