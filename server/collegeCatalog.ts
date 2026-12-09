import { catalogCollege, DISCOVER_SELECT, type CatalogCollege } from "../src/lib/collegeSearch.js";

// Public college facts only. Strip raw Scorecard payloads and opaque vectors on the server.
const cache = new Map<string, { expires: number; rows: CatalogCollege[] }>();
const extra = "raw_scorecard_data,financial_aid_available,financial_aid_data,campus_format,campus_format_data,gender_policy,women_only,men_only,religious_affiliation_name,nearby_places_score,study_abroad_available,average_net_price,latitude,longitude";
export async function collegeCatalogPage(key: string, offset: number, limit: number): Promise<CatalogCollege[]> {
  if (!key) throw new Error("College catalog is not configured");
  if (!Number.isInteger(offset) || offset < 0 || offset > 50000 || !Number.isInteger(limit) || limit < 1 || limit > 250) throw new Error("Invalid page");
  const cacheKey = `${offset}:${limit}`;
  const cached = cache.get(cacheKey);
  if (cached && cached.expires > Date.now()) return cached.rows;
  const url = new URL("https://zxqvhyqvcwwgavxabrog.supabase.co/rest/v1/colleges");
  url.search = new URLSearchParams({ select: `${DISCOVER_SELECT},${extra}`, order: "id.asc", offset: String(offset), limit: String(limit) }).toString();
  const response = await fetch(url, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error("College catalog unavailable");
  const raw = await response.json() as Record<string, unknown>[];
  if (!Array.isArray(raw)) throw new Error("Invalid catalog response");
  const rows = raw.map((row) => catalogCollege(row, "")).filter((row) => row.name);
  cache.set(cacheKey, { rows, expires: Date.now() + 3600000 });
  if (cache.size > 200) cache.delete(cache.keys().next().value!);
  return rows;
}
