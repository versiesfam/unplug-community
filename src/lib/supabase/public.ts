import { createClient } from "@supabase/supabase-js";

/** Anonymous client without cookies, for public data in the sitemap and AI files. Null if not configured. */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}
