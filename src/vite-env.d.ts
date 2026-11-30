/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_COLLEGEDATA_URL: string;
  readonly VITE_COLLEGEDATA_ANON_KEY: string;
  readonly VITE_GOOGLE_WEB_CLIENT_ID: string;
  readonly VITE_STRIPE_PUBLISHABLE_KEY: string;
}

declare module "*.md?raw" {
  const content: string;
  export default content;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
