import { route, body, ok, ApiError, clientIp } from "@/lib/http";
import { requireAdmin } from "@/lib/security/auth";
import { audit } from "@/lib/security/audit";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminOrderUpdateSchema } from "@/lib/validation/schemas";
import { env } from "@/lib/env";
import { esc, layout, sendEmail } from "@/lib/email/send";
export const PATCH = route(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const { user } = await requireAdmin(); const { id } = await ctx.params; const i = await body(req, adminOrderUpdateSchema); const db = supabaseAdmin();
  const { data: o } = await db.from("orders").select("id,reference,status,request_id,customers(email,full_name)").eq("id", id).maybeSingle();
  if (!o) throw new ApiError(404, "Order not found");
  if (i.status && ["pending_payment", "cancelled", "refunded"].includes(o.status) && i.status !== "cancelled") throw new ApiError(409, "Order must be paid before work can progress");
  const patch: Record<string, unknown> = {};
  if (i.status) patch.status = i.status; if (i.assignedTo !== undefined) patch.assigned_to = i.assignedTo; if (i.internalNotes !== undefined) patch.internal_notes = i.internalNotes;
  if (Object.keys(patch).length) await db.from("orders").update(patch).eq("id", id);
  if (i.status === "completed" && o.request_id) await db.from("project_requests").update({ status: "completed" }).eq("id", o.request_id);
  if (i.status === "in_progress" && o.request_id) await db.from("project_requests").update({ status: "in_progress" }).eq("id", o.request_id);
  if (i.status || i.note) await db.from("project_updates").insert({ order_id: id, status: i.status ?? null, note: i.note ?? null, is_customer_visible: i.notifyCustomer || !!i.status, created_by: user.id });
  const c = (o as any).customers;
  if (i.notifyCustomer && c) await sendEmail(c.email, i.status === "completed" ? `Your project is complete (${o.reference})` : `Update on your order ${o.reference}`,
    layout(i.status === "completed" ? "Your project is complete 🎉" : "Project update", `<p>${esc(i.note ?? (i.status === "completed" ? "Your deliverables are ready to download." : "There's a new update on your project."))}</p>`,
      { label: "Open your dashboard", url: `${env().NEXT_PUBLIC_SITE_URL}/dashboard/orders` }));
  await audit(user.id, "order.update", "order", id, i, clientIp(req));
  return ok();
});
