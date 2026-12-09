# Enrichment setup handoff

## Current state

Core scoring and structured Discover work without enrichment credentials. `/api/discover-match` returns unavailable unless explicitly enabled. The endpoint and SQL are staged infrastructure; the client does not yet consume semantic matches. No credentials should be placed in client code or committed files.

## Server configuration

Configure `OPENAI_API_KEY`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` in a trusted server/ingestion environment. The matching endpoint uses the existing public `VITE_SUPABASE_ANON_KEY` plus the caller's Supabase bearer token; it never exposes the service-role key. Keep `SEMANTIC_MATCH_ENABLED` unset until the steps below pass. The staged endpoint currently targets the app's existing Supabase project; change the server project constant if deploying another project.

1. Back up the database and apply `supabase/migrations/202612070001_college_semantic_matching.sql` with administrative access. This creates separate model-versioned vector storage and a per-user daily request budget. It does not overwrite legacy vectors.
2. Prepare a reviewed JSON array containing `college_id`, `description`, `source_url` (HTTPS), and `reviewed_at` (ISO date). IDs must match the catalog. Descriptions should cover setting, student life, size, ownership, and nearby amenities, with source provenance. Do not include student profiles or academic records.
3. Validate locally without any network request:
   ```sh
   node scripts/prepare-college-embeddings.mjs reviewed-colleges.json
   ```
4. From the configured server environment, explicitly ingest:
   ```sh
   node scripts/prepare-college-embeddings.mjs reviewed-colleges.json --apply
   ```
   This incurs embedding usage and writes reviewed records. It uses `text-embedding-3-small` with 256 dimensions consistently for both school and preference vectors.
5. Verify authenticated reads, denied anonymous access, denied browser writes, and the 20-requests-per-user-per-day budget in staging. Test vector coverage for the full candidate set. Missing coverage returns unavailable rather than mixing scoring methods.
6. Enable the endpoint in staging only. Send `{filters, candidateIds}` to `/api/discover-match` with a Supabase bearer token. Candidate IDs must already satisfy hard constraints. The endpoint returns similarities, not admission probabilities.
7. Before production activation, connect the client with stale-response protection and structured-score fallback, validate ranking quality, and approve the internal semantic preference blend. Embeddings belong only in the 30% preference allocation. No unapproved blend is currently applied.

## Scorecard, CDS, and Places

- Refresh Scorecard fields on a scheduled backend job with retrieval date, source, and missing-value handling. Preserve program coverage and residency-specific total costs. Do not send the raw dataset to the browser.
- Supply a vetted CDS source and approved mapping for each required field. CDS ingestion is not implemented because no source or mapping was provided. Unknown values must remain unknown.
- Configure Google Places credentials server-side. Nearby Search requires a field mask; request only needed fields. Agree on amenity categories, radius, density normalization, and the 0–10 scoring rubric before creating a nearby score. No Places importer or fabricated amenity score is enabled.
- Add refresh dates and provenance to enrichment records; test behavior when sources fail or become stale. Retain structured scoring when semantic enrichment is unavailable.

Provider references: [OpenAI embeddings](https://developers.openai.com/api/docs/guides/embeddings), [Google Places Nearby Search](https://developers.google.com/maps/documentation/places/web-service/nearby-search), [Scorecard institution documentation](https://collegescorecard.ed.gov/assets/InstitutionDataDocumentation.pdf).

## Release checks

Run `npm test` and `npm run build`. Verify the perfect-SAT/ACT regression, account restore, explicit test-optional mode, absent hard-filter data, and failure fallback. Deploying this code alone does not enable the enrichment pipeline or make browser scoring server-authoritative.
