import { preferenceText } from "../src/lib/semanticPreference.js";
const MODEL = "text-embedding-3-small";
const DIMENSIONS = 256;
const PROJECT = "https://zxqvhyqvcwwgavxabrog.supabase.co";
export async function semanticMatch(keys: { enabled: boolean; openai: string; catalog: string }, authorization: string, body: unknown) {
  if (!keys.enabled || !keys.openai || !keys.catalog) return { status: 503, body: { available: false } };
  if (!authorization.startsWith("Bearer ")) return { status: 401, body: { available: false } };
  const headers = { apikey: keys.catalog, Authorization: authorization, "Content-Type": "application/json" };
  const user = await fetch(`${PROJECT}/auth/v1/user`, { headers, signal: AbortSignal.timeout(10000) });
  if (!user.ok) return { status: 401, body: { available: false } };
  if (!body || typeof body !== "object") return { status: 400, body: { available: false } };
  const input = body as { filters?: unknown; candidateIds?: unknown };
  if (!Array.isArray(input.candidateIds) || !input.candidateIds.length || input.candidateIds.length > 5000 || input.candidateIds.some(id => typeof id !== "string" || id.length > 80)) return { status: 400, body: { available: false } };
  const text = preferenceText(input.filters);
  if (!text || text.length > 2000) return { status: 400, body: { available: false } };
  const budget = await fetch(`${PROJECT}/rest/v1/rpc/consume_semantic_budget`, { method: "POST", headers, body: "{}", signal: AbortSignal.timeout(10000) });
  if (!budget.ok || await budget.json() !== true) return { status: 429, body: { available: false } };
  const response = await fetch("https://api.openai.com/v1/embeddings", { method: "POST", headers: { Authorization: `Bearer ${keys.openai}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: MODEL, dimensions: DIMENSIONS, input: text }), signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error("Embedding unavailable");
  const embedding = (await response.json() as { data?: { embedding?: number[] }[] }).data?.[0]?.embedding;
  if (!embedding || embedding.length !== DIMENSIONS || !embedding.every(Number.isFinite)) throw new Error("Invalid embedding");
  const matches = await fetch(`${PROJECT}/rest/v1/rpc/match_college_preferences`, { method: "POST", headers, body: JSON.stringify({ query_embedding: embedding, candidate_ids: input.candidateIds }), signal: AbortSignal.timeout(10000) });
  if (!matches.ok) throw new Error("Semantic catalog unavailable");
  const rows = await matches.json() as { college_id: string; similarity: number }[];
  // Do not compare a partially embedded catalog using two different scoring modes.
  if (!Array.isArray(rows) || rows.length !== new Set(input.candidateIds).size || rows.some(row => !Number.isFinite(row.similarity))) return { status: 503, body: { available: false } };
  return { status: 200, body: { available: true, model: MODEL, matches: rows } };
}
