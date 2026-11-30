import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
/** Service-role client. Bypasses RLS: use only in server code after authorising the caller. */
export function supabaseAdmin() {
  const e = env();
  return createClient(e.NEXT_PUBLIC_SUPABASE_URL, e.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}
