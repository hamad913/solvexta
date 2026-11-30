import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ApiError } from "@/lib/http";
type Db = ReturnType<typeof supabaseAdmin>;
/** Finds or creates the customer row. Guests are rows with user_id = null; signing up later links them. */
export async function upsertCustomer(db: Db, i: { userId?: string | null; email: string; fullName?: string | null; phone?: string | null; country?: string | null }) {
  const email = i.email.trim().toLowerCase();
  const updateExisting = async (id: string, linkUser = false) => {
    const { data, error } = await db.from("customers").update({
      email,
      ...(linkUser && i.userId ? { user_id: i.userId } : {}),
      ...(i.fullName !== undefined ? { full_name: i.fullName } : {}),
      ...(i.phone !== undefined ? { phone: i.phone } : {}),
      ...(i.country !== undefined ? { country_code: i.country } : {}),
    }).eq("id", id).select().single();
    if (error || !data) throw new ApiError(500, "Could not update customer details");
    return data;
  };
  if (i.userId) {
    const { data, error } = await db.from("customers").select("*").eq("user_id", i.userId).maybeSingle();
    if (error) throw new ApiError(500, "Could not find customer details");
    if (data) return updateExisting(data.id);
    const { data: guest, error: guestError } = await db.from("customers").select("*").eq("email", email).is("user_id", null).maybeSingle();
    if (guestError) throw new ApiError(500, "Could not find customer details");
    if (guest) return updateExisting(guest.id, true);
  } else {
    const { data, error } = await db.from("customers").select("*").eq("email", email).is("user_id", null).maybeSingle();
    if (error) throw new ApiError(500, "Could not find customer details");
    if (data) return updateExisting(data.id);
  }
  const { data, error } = await db.from("customers").insert({ user_id: i.userId ?? null, email, full_name: i.fullName ?? null, phone: i.phone ?? null, country_code: i.country ?? null }).select().single();
  if (error) throw new ApiError(500, "Could not save customer details");
  return data;
}
export async function getSetting<T = unknown>(db: Db, key: string, fallback: T): Promise<T> {
  const { data } = await db.from("website_settings").select("value").eq("key", key).maybeSingle();
  return (data?.value as T) ?? fallback;
}
