import { route, body, ok, ApiError, clientIp } from "@/lib/http";
import { requireAdmin } from "@/lib/security/auth";
import { audit } from "@/lib/security/audit";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getGateway } from "@/lib/payments";
import { refundSchema } from "@/lib/validation/schemas";
import { toMinor } from "@/lib/pricing/money";
/** Admin-only. Full or partial refund through the gateway; manual payments are just marked (refund the money yourself). */
export const POST = route(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const { user } = await requireAdmin(); const { id } = await ctx.params; const i = await body(req, refundSchema); const db = supabaseAdmin();
  const { data: p } = await db.from("payments").select("*").eq("order_id", id).in("status", ["paid", "partially_refunded"]).maybeSingle();
  if (!p) throw new ApiError(404, "No refundable payment");
  const remaining = Number(p.amount_minor) - Number(p.refunded_minor);
  const amount = i.amount ? toMinor(i.amount) : remaining;
  if (amount <= 0 || amount > remaining) throw new ApiError(422, "Invalid refund amount");
  const gw = getGateway(p.provider);
  if (gw.refund) await gw.refund({ providerRef: p.provider_ref, amountMinor: amount, currency: p.currency, reason: i.reason });
  const refunded = Number(p.refunded_minor) + amount, full = refunded >= Number(p.amount_minor);
  await db.from("payments").update({ refunded_minor: refunded, status: full ? "refunded" : "partially_refunded" }).eq("id", p.id);
  if (full) await db.from("orders").update({ status: "refunded" }).eq("id", id);
  await audit(user.id, "payment.refund", "order", id, { amount, full, via: gw.refund ? gw.id : "manual" }, clientIp(req));
  return ok({ refundedMinor: refunded, full });
});
