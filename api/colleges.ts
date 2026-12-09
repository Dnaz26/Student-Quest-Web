import type { IncomingMessage, ServerResponse } from "node:http";
import { collegeCatalogPage } from "../server/collegeCatalog.js";
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader("Content-Type", "application/json");
  if (req.method !== "GET") { res.statusCode = 405; res.end(JSON.stringify({ error: "Method not allowed" })); return; }
  try {
    const url = new URL(req.url ?? "/", "http://localhost");
    const rows = await collegeCatalogPage(process.env.VITE_SUPABASE_ANON_KEY ?? "", Number(url.searchParams.get("offset") ?? 0), Number(url.searchParams.get("limit") ?? 250));
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=3600");
    res.end(JSON.stringify(rows));
  } catch { res.statusCode = 503; res.end(JSON.stringify({ error: "College catalog unavailable" })); }
}
