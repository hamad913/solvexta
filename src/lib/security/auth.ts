import "server-only";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ApiError } from "@/lib/http";
import { env } from "@/lib/env";
export async function getUser() { const { data } = await (await supabaseServer()).auth.getUser(); return data.user; }
export async function requireUser() { const u = await getUser(); if (!u) throw new ApiError(401, "Please sign in"); return u; }
/** Role is read from the DB on every call (never from the JWT/client). */
export async function requireStaff() {
  const u = await requireUser();
  const { data } = await supabaseAdmin().from("profiles").select("role").eq("id", u.id).maybeSingle();
  if (!data || !["staff", "admin"].includes(data.role)) throw new ApiError(403, "Forbidden");
  return { user: u, role: data.role as "staff" | "admin" };
}
export async function requireAdmin() {
  const s = await requireStaff();
  const adminEmail = env().ADMIN_EMAIL?.trim().toLowerCase();
  if (s.role !== "admin" || !adminEmail || s.user.email?.trim().toLowerCase() !== adminEmail) {
    throw new ApiError(403, "Forbidden");
  }
  return s;
}
export async function customerForUser(userId: string) {
  const { data } = await supabaseAdmin().from("customers").select("*").eq("user_id", userId).maybeSingle();
  return data;
}
