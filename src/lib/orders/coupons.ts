import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ApiError } from "@/lib/http";
type Db = ReturnType<typeof supabaseAdmin>;
/** Returns the discount in minor units and the coupon id. Throws a friendly 422 if unusable. */
export async function applyCoupon(db: Db, code: string, o: { subtotalMinor: number; currency: string; serviceId: string | null; customerId: string }) {
  const { data: c } = await db.from("coupons").select("*").eq("code", code.toUpperCase()).eq("is_active", true).maybeSingle();
  const bad = (m: string) => new ApiError(422, m);
  if (!c) throw bad("This coupon code is not valid");
  if (c.expires_at && new Date(c.expires_at) < new Date()) throw bad("This coupon has expired");
  if (c.service_id && c.service_id !== o.serviceId) throw bad("This coupon does not apply to the selected service");
  if (c.amount_off_minor && c.currency !== o.currency) throw bad("This coupon is not available in the selected currency");
  if (c.max_redemptions) {
    const { count } = await db.from("coupon_redemptions").select("id", { count: "exact", head: true }).eq("coupon_id", c.id);
    if ((count ?? 0) >= c.max_redemptions) throw bad("This coupon has reached its usage limit");
  }
  if (c.first_order_only) {
    const { count } = await db.from("orders").select("id", { count: "exact", head: true }).eq("customer_id", o.customerId).in("status", ["paid", "in_progress", "completed"]);
    if ((count ?? 0) > 0) throw bad("This coupon is for first orders only");
  }
  const raw = c.percent_off ? Math.round((o.subtotalMinor * Number(c.percent_off)) / 100) : Number(c.amount_off_minor);
  return { couponId: c.id as string, discountMinor: Math.min(raw, o.subtotalMinor) };
}
