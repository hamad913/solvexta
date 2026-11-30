import { route, ok, ApiError, clientIp } from "@/lib/http";
import { requireAdmin } from "@/lib/security/auth";
import { audit } from "@/lib/security/audit";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { settlePayment } from "@/lib/orders/settle";
/** Staff confirm a bank transfer / manual invoice was received. Card payments can only be settled by the verified webhook path. */
export const POST = route(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const { user } = await requireAdmin(); const { id } = await ctx.params;
  const { data: p } = await supabaseAdmin().from("payments").select("provider,provider_ref").eq("order_id", id).eq("provider", "manual").eq("status", "pending").maybeSingle();
  if (!p) throw new ApiError(404, "No pending manual payment for this order");
  const r = await settlePayment("manual", p.provider_ref, { confirmedByStaff: true });
  await audit(user.id, "payment.manual_confirmed", "order", id, null, clientIp(req));
  return ok(r);
});
