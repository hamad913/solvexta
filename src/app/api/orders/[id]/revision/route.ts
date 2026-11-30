import { route, body, ok, ApiError } from "@/lib/http";
import { requireUser, customerForUser } from "@/lib/security/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { revisionSchema } from "@/lib/validation/schemas";
import { esc, notifyAdmin } from "@/lib/email/send";
/** Customer requests a revision. Enforced against the package's revision_limit. */
export const POST = route(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const { id } = await ctx.params; const user = await requireUser(); const { note } = await body(req, revisionSchema); const db = supabaseAdmin();
  const c = await customerForUser(user.id);
  const { data: o } = await db.from("orders").select("id,reference,status,customer_id, order_items(package_id, service_packages(revision_limit))").eq("id", id).maybeSingle();
  if (!c || !o || o.customer_id !== c.id) throw new ApiError(404, "Order not found");
  if (!["paid", "in_progress", "completed"].includes(o.status)) throw new ApiError(409, "Revisions are available once the order is paid");
  const limits = (o as any).order_items.map((it: any) => it.service_packages?.revision_limit).filter((n: unknown) => typeof n === "number");
  const max = limits.length ? Math.min(...limits) : null;
  const { count } = await db.from("project_updates").select("id", { count: "exact", head: true }).eq("order_id", id).eq("is_revision_request", true);
  if (max !== null && (count ?? 0) >= max) throw new ApiError(409, `You've used all ${max} revision(s) included in your package. Contact us for additional changes.`);
  await db.from("project_updates").insert({ order_id: id, status: "in_progress", note, is_revision_request: true, created_by: user.id });
  await db.from("orders").update({ status: "in_progress" }).eq("id", id);
  await notifyAdmin(`Revision requested: ${o.reference}`, `<p>${esc(note)}</p>`);
  return ok({ used: (count ?? 0) + 1, limit: max }, 201);
});
