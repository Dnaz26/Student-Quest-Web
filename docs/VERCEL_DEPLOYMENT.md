# Vercel deployment handoff

Import `Dnaz26/Student-Quest-Web`, production branch `main`, repository root directory.
Use the Vite preset, build command `npm run build`, output directory `dist`, and install with `npm ci`.
The existing `vercel.json` preserves `/api/*` functions and routes client-side pages to `index.html`.

## Environment variables

Set these in Vercel before building, then redeploy after changes. Copy values securely from the project owner; never commit `.env` files.

- `VITE_SUPABASE_ANON_KEY`: required for browser data access and the college catalog API.
- `VITE_SUPABASE_URL`: existing Supabase project URL (the app has an existing project fallback). College APIs currently target the existing project, so changing projects also requires updating those constants.
- `OPENAI_API_KEY` or `DEEPSEEK_API_KEY`: needed for Questy AI responses.
- For paid billing: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_URL` (or `VITE_SUPABASE_URL`). Configure Stripe’s webhook destination for the deployed `/api/billing/webhook` endpoint.
- Keep `SEMANTIC_MATCH_ENABLED` unset until the setup and validation in `ENRICHMENT_SETUP.md` are completed.

Only public Supabase configuration belongs in `VITE_*` variables. Service-role, Stripe, and AI keys must remain server-only.

## Deployment verification

Run `npm test` and `npm run build`. After deployment, check the homepage and deep-link refresh, `/api/colleges?offset=0&limit=10` (JSON, not HTML), school search, ten-school limit, saved mode selection, onboarding completion, and authenticated profile persistence. Test billing in Stripe test mode before accepting payments.

Local checks do not verify production credentials, Supabase policies, Stripe webhooks, or Vercel runtime behavior. Admission estimates and comparison colors remain provisional; school data and logos can be missing. Semantic enrichment is staged, not active. The build has an existing large-bundle warning.
