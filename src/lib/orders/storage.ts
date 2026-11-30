import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
/** Confirms an object really exists (the client could claim any path). */
export async function objectExists(bucket: string, path: string) {
  const i = path.lastIndexOf("/"); const dir = path.slice(0, i), name = path.slice(i + 1);
  const { data } = await supabaseAdmin().storage.from(bucket).list(dir, { search: name, limit: 5 });
  return !!data?.some((f) => f.name === name);
}
