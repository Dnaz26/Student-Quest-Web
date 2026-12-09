// Dry run by default. Inputs are reviewed public college descriptions, never student records.
import { readFile } from 'node:fs/promises';
const file = process.argv[2];
if (!file) throw new Error('Usage: node scripts/prepare-college-embeddings.mjs reviewed-colleges.json [--apply]');
const rows = JSON.parse(await readFile(file, 'utf8'));
if (!Array.isArray(rows) || !rows.length) throw new Error('Expected a nonempty array');
const ids = new Set();
for (const row of rows) {
  if (typeof row.college_id !== 'string' || !row.college_id || ids.has(row.college_id) || typeof row.description !== 'string' || !row.description.trim() || row.description.length > 12000 || !/^https:\/\//.test(row.source_url ?? '') || !Number.isFinite(Date.parse(row.reviewed_at))) throw new Error('Invalid or duplicate reviewed college record');
  ids.add(row.college_id);
}
console.log(`Validated ${rows.length} college descriptions.`);
if (!process.argv.includes('--apply')) { console.log('Dry run: no API calls or database writes.'); process.exit(0); }
const { OPENAI_API_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL } = process.env;
if (!OPENAI_API_KEY || !SUPABASE_SERVICE_ROLE_KEY || !SUPABASE_URL) throw new Error('Configure server credentials first');
for (const row of rows) {
  const response = await fetch('https://api.openai.com/v1/embeddings', { method: 'POST', headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'text-embedding-3-small', dimensions: 256, input: row.description }), signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Embedding failed: ${response.status}`);
  const embedding = (await response.json()).data?.[0]?.embedding;
  if (!Array.isArray(embedding) || embedding.length !== 256 || !embedding.every(Number.isFinite)) throw new Error('Invalid embedding');
  const saved = await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/college_semantic_profiles?on_conflict=college_id`, { method: 'POST', headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ college_id: row.college_id, description: row.description, source_url: row.source_url, reviewed_at: row.reviewed_at, model: 'text-embedding-3-small', embedding, updated_at: new Date().toISOString() }), signal: AbortSignal.timeout(30000) });
  if (!saved.ok) throw new Error(`Catalog write failed: ${saved.status}`);
}
console.log(`Stored ${rows.length} reviewed embeddings.`);
