import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getGateway } from "@/lib/payments";
import { env } from "@/lib/env";
import { formatMoney } from "@/lib/pricing/money";
import type { Currency } from "@/lib/pricing/currency";
import { esc, layout, notifyAdmin, sendEmail } from "@/lib/email/send";

/**
 * The single place an order can become "paid". Called from the webhook (after a server-side lookup with the
 * gateway) or by staff confirming a bank transfer. Idempotent: replaying an event is harmless.
 */
export async function settlePayment(provider: string, providerRef: string, opts: { confirmedByStaff?: boolean } = {}) {
  const db = supabaseAdmin();
  const { data: pay } = await db.from("payments").select("*, orders(*)").eq("provider", provider).eq("provider_ref", providerRef).maybeSingle();
  if (!pay) throw new Error(`Unknown payment ${provider}/${providerRef}`);

  let status: "paid" | "failed" | "cancelled" | "pending";
  if (opts.confirmedByStaff) status = "paid";
  else {
    const remote = await getGateway(provider).fetchPayment(providerRef);
    if (remote.status === "paid" && (remote.amountMinor !== Number(pay.amount_minor) || remote.currency.toUpperCase() !== pay.currency))
      throw new Error(`Amount/currency mismatch for ${providerRef}`);
    status = remote.status;
  }
  if (status === "pending") return { changed: false };

  if (status !== "paid") {
    await db.from("payments").update({ status: status === "failed" ? "failed" : "cancelled" }).eq("id", pay.id).eq("status", "pending");
    if (status === "failed") {
      const { data: c } = await db.from("customers").select("email").eq("id", pay.orders.customer_id).single();
      if (c) await sendEmail(c.email, "Your payment did not go through", layout("Payment unsuccessful", `<p>Your payment for order <b>${esc(pay.orders.reference)}</b> could not be completed. You have not been charged. You can try again from your dashboard.</p>`));
    }
    return { changed: true };
  }
  // First transition to paid only (guards against duplicate webhooks).
  const { data: moved } = await db.from("payments").update({ status: "paid" }).eq("id", pay.id).neq("status", "paid").select("id");
  if (!moved?.length) return { changed: false };

  const order = pay.orders;
  await db.from("orders").update({ status: "paid" }).eq("id", order.id).eq("status", "pending_payment");
  if (order.coupon_id) await db.from("coupon_redemptions").upsert({ coupon_id: order.coupon_id, order_id: order.id, customer_id: order.customer_id }, { onConflict: "coupon_id,order_id", ignoreDuplicates: true });
  if (order.request_id) await db.from("project_requests").update({ status: "approved" }).eq("id", order.request_id);
  if (order.quotation_id) await db.from("quotations").update({ status: "accepted" }).eq("id", order.quotation_id);
  await db.from("project_updates").insert({ order_id: order.id, status: "paid", note: "Payment received. Thank you!", is_customer_visible: true });

  const { data: cust } = await db.from("customers").select("email,full_name").eq("id", order.customer_id).single();
  const total = formatMoney(Number(order.total_minor), order.currency as Currency);
  if (cust) await sendEmail(cust.email, `Payment received: ${order.reference}`, layout("Payment received",
    `<p>Hi ${esc(cust.full_name ?? "there")}, we've received your payment of <b>${esc(total)}</b> for order <b>${esc(order.reference)}</b>. We'll start work and keep you updated.</p>`,
    { label: "View your order", url: `${env().NEXT_PUBLIC_SITE_URL}/dashboard/orders` }));
  await notifyAdmin(`Payment received: ${order.reference}`, `<p>${esc(total)} paid via ${esc(provider)} by ${esc(cust?.email)}.</p>`);
  return { changed: true };
}
