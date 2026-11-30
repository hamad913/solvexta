import { route, body, ok, ApiError } from "@/lib/http";
import { limit } from "@/lib/security/rate-limit";
import { requireUser, customerForUser } from "@/lib/security/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { messageSchema } from "@/lib/validation/schemas";
import { env } from "@/lib/env";
import { esc, notifyAdmin, sendEmail, layout } from "@/lib/email/send";
export const GET = route(async (req) => {
  const user = await requireUser(); const db = supabaseAdmin();
  const { data: prof } = await db.from("profiles").select("role").eq("id", user.id).single();
  const staff = ["staff", "admin"].includes(prof?.role);
  const customerId = staff ? new URL(req.url).searchParams.get("customerId") : (await customerForUser(user.id))?.id;
  if (!customerId) return ok({ messages: [] });
  const { data } = await db.from("messages").select("id,body,from_staff,order_id,created_at,read_at").eq("customer_id", customerId).order("created_at");
  return ok({ messages: data ?? [] });
});
export const POST = route(async (req) => {
  limit(req, "messages", 20, 10 * 60_000);
  const user = await requireUser(); const i = await body(req, messageSchema); const db = supabaseAdmin();
  const { data: prof } = await db.from("profiles").select("role").eq("id", user.id).single();
  const staff = ["staff", "admin"].includes(prof?.role);
  let customerId: string;
  if (staff) { if (!i.customerId) throw new ApiError(422, "customerId required"); customerId = i.customerId; }
  else {
    const c = await customerForUser(user.id); if (!c) throw new ApiError(403, "Forbidden"); customerId = c.id;
    if (i.orderId) { const { data: o } = await db.from("orders").select("customer_id").eq("id", i.orderId).maybeSingle(); if (o?.customer_id !== c.id) throw new ApiError(403, "Forbidden"); }
  }
  const { error } = await db.from("messages").insert({ customer_id: customerId, order_id: i.orderId ?? null, sender_id: user.id, from_staff: staff, body: i.body });
  if (error) throw new ApiError(500, "Could not send message");
  if (staff) { const { data: c } = await db.from("customers").select("email").eq("id", customerId).single();
    if (c) await sendEmail(c.email, "New message from Solvexta", layout("You have a new message", `<p>${esc(i.body.slice(0, 300))}</p>`, { label: "Reply in your dashboard", url: `${env().NEXT_PUBLIC_SITE_URL}/dashboard/messages` })); }
  else await notifyAdmin("New support message", `<p>${esc(i.body.slice(0, 500))}</p>`);
  return ok({ ok: true }, 201);
});
