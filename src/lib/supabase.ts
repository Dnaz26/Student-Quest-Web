import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const PROJECT_URL = "https://zxqvhyqvcwwgavxabrog.supabase.co";

let client: SupabaseClient | null = null;

export function studentQuestAnonKey(): string {
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";
  if (!anonKey) throw new Error("missing anon");
  return anonKey;
}

export function getSupabase(): SupabaseClient {
  const anonKey = studentQuestAnonKey();
  const url = import.meta.env.VITE_SUPABASE_URL?.trim() || PROJECT_URL;
  if (url !== PROJECT_URL) throw new Error("wrong project");
  if (!client) {
    client = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          headers.set("apikey", anonKey);
          if (!headers.has("Authorization")) headers.set("Authorization", `Bearer ${anonKey}`);
          return fetch(input, { ...init, headers });
        },
      },
    });
  }
  return client;
}
