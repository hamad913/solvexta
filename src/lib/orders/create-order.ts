import "server-only";
import { env } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ApiError } from "@/lib/http";
import { cardGateway } from "@/lib/payments";
import { manualGateway } from "@/lib/payments/manual";
import { upsertCustomer, getSetting } from "./customers";
import { applyCoupon } from "./coupons";
import type { Currency } from "@/lib/pricing/currency";

export type CheckoutInput = {
  userId?: string | null; userEmail?: string | null; packageId?: string; quotationId?: string; currency: Currency;
  couponCode?: string; method: "card" | "bank_transfer"; requestId?: string;
  contact?: { fullName: string; email: string; phone?: string }; countryCode?: string;
};
/**
 * The browser only sends package/quotation IDs. Amounts and currency are read from the database here;
 * nothing price-related from the client is trusted.
 */
export async function createOrderAndSession(i: CheckoutInput) {
  const db = supabaseAdmin(); const site = env().NEXT_PUBLIC_SITE_URL;
  const email = i.userEmail ?? i.contact?.email;
  if (!email) throw new ApiError(422, "Email is required");
  const customer = await upsertCustomer(db, { userId: i.userId, email, fullName: i.contact?.fullName, phone: i.contact?.phone, country: i.countryCode });

  let currency = i.currency, subtotal = 0, serviceId: string | null = null, itemName = "", packageId: string | null = null, quotationId: string | null = null, requestId = i.requestId ?? null;
  if (i.packageId) {
    const { data: pkg } = await db.from("service_packages").select("id,name,service_id,is_active, services(is_active,name), package_prices(currency,amount_minor)").eq("id", i.packageId).maybeSingle();
    if (!pkg || !pkg.is_active || !(pkg as any).services?.is_active) throw new ApiError(404, "Package not available");
    const price = (pkg.package_prices as any[]).find((p) => p.currency === currency);
    if (!price) throw new ApiError(422, "This package has no price in the selected currency. Please request a quote.");
    subtotal = Number(price.amount_minor); serviceId = pkg.service_id; packageId = pkg.id; itemName = `${(pkg as any).services.name}: ${pkg.name}`;
  } else {
    const { data: q } = await db.from("quotations").select("*, project_requests(id,customer_id,service_id)").eq("id", i.quotationId!).maybeSingle();
    if (!q || q.status !== "sent") throw new ApiError(404, "Quotation not available");
    if (q.expires_at && new Date(q.expires_at) < new Date()) throw new ApiError(410, "This quotation has expired");
    if ((q as any).project_requests.customer_id !== customer.id && !i.userId) { /* guests pay via the emailed link: the UUID is the capability */ }
    subtotal = Number(q.amount_minor); currency = q.currency; quotationId = q.id; requestId = q.request_id;
    serviceId = (q as any).project_requests.service_id; itemName = `Custom project quotation`;
  }

  let discount = 0, couponId: string | null = null;
  if (i.couponCode) ({ discountMinor: discount, couponId } = await applyCoupon(db, i.couponCode, { subtotalMinor: subtotal, currency, serviceId, customerId: customer.id }));
  const taxPct = Number(await getSetting(db, "private.tax_rate_percent", 0));
  const tax = Math.round(((subtotal - discount) * taxPct) / 100), total = subtotal - discount + tax;
  if (total <= 0) throw new ApiError(422, "Order total must be greater than zero");

  const { data: order, error } = await db.from("orders").insert({
    customer_id: customer.id, request_id: requestId, quotation_id: quotationId, currency, subtotal_minor: subtotal,
    discount_minor: discount, tax_minor: tax, total_minor: total, country_code: i.countryCode ?? customer.country_code, coupon_id: couponId,
  }).select().single();
  if (error || !order) throw new ApiError(500, "Could not create order");
  await db.from("order_items").insert({ order_id: order.id, package_id: packageId, name: itemName, unit_amount_minor: subtotal });
  if (requestId) await db.from("project_requests").update({ status: "awaiting_payment" }).eq("id", requestId);

  const bank = await getSetting<{ enabled: boolean; instructions: string }>(db, "private.bank_transfer", { enabled: false, instructions: "" });
  const gateway = i.method === "bank_transfer" ? manualGateway : cardGateway();
  if (i.method === "bank_transfer" && !bank.enabled) throw await fail(db, order.id, 422, "Bank transfer is not available");
  if (!gateway) throw await fail(db, order.id, 503, "Card payments are not enabled yet. Please choose bank transfer or contact us.");

  try {
    const s = await gateway.createSession({ orderRef: order.reference, amountMinor: total, currency, customer: { email, name: customer.full_name },
      description: itemName, returnUrl: `${site}/dashboard/orders?ref=${order.reference}`, webhookUrl: `${site}/api/webhooks/${gateway.id}` });
    await db.from("payments").insert({ order_id: order.id, provider: gateway.id, provider_ref: s.providerRef, amount_minor: total, currency });
    return { orderId: order.id, reference: order.reference, redirectUrl: s.redirectUrl, instructions: gateway.id === "manual" ? bank.instructions : undefined };
  } catch (e) { console.error("[checkout]", e); throw await fail(db, order.id, 502, "Could not start payment. Please try again."); }
}
async function fail(db: ReturnType<typeof supabaseAdmin>, orderId: string, status: number, msg: string) {
  await db.from("orders").update({ status: "cancelled" }).eq("id", orderId);
  return new ApiError(status, msg);
}
