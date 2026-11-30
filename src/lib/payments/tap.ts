import "server-only";
import { env } from "@/lib/env";
import type { PaymentGateway, RemoteStatus } from "./gateway";
// Tap Payments (https://developers.tap.company). Use sandbox secret key (sk_test_...) until merchant approval.
const BASE = "https://api.tap.company/v2";
const headers = () => ({ Authorization: `Bearer ${env().TAP_SECRET_KEY}`, "Content-Type": "application/json" });
const mapStatus = (s: string): RemoteStatus =>
  s === "CAPTURED" ? "paid" : ["FAILED", "DECLINED", "RESTRICTED", "TIMEDOUT", "UNKNOWN"].includes(s) ? "failed"
  : ["CANCELLED", "ABANDONED", "VOID"].includes(s) ? "cancelled" : "pending";

export const tapGateway: PaymentGateway = {
  id: "tap",
  async createSession(i) {
    const r = await fetch(`${BASE}/charges`, { method: "POST", headers: headers(), body: JSON.stringify({
      amount: i.amountMinor / 100, currency: i.currency, customer_initiated: true, threeDSecure: true, save_card: false,
      description: i.description, reference: { transaction: i.orderRef, order: i.orderRef },
      customer: { first_name: i.customer.name ?? "Customer", email: i.customer.email },
      source: { id: "src_all" }, redirect: { url: i.returnUrl }, post: { url: i.webhookUrl },
    }) });
    const j = await r.json();
    if (!r.ok || !j.id || !j.transaction?.url) throw new Error(`Tap createSession failed: ${r.status} ${JSON.stringify(j).slice(0, 300)}`);
    return { redirectUrl: j.transaction.url, providerRef: j.id };
  },
  parseWebhook(raw) {
    try { const j = JSON.parse(raw); if (!j?.id || typeof j.id !== "string") return null;
      return { eventId: `${j.id}:${j.status ?? "?"}`, providerRef: j.id, payload: j }; } catch { return null; }
  },
  async fetchPayment(ref) {
    const r = await fetch(`${BASE}/charges/${encodeURIComponent(ref)}`, { headers: headers() });
    const j = await r.json();
    if (!r.ok) throw new Error(`Tap fetch failed: ${r.status}`);
    return { status: mapStatus(String(j.status)), amountMinor: Math.round(Number(j.amount) * 100), currency: String(j.currency) };
  },
  async refund(i) {
    const r = await fetch(`${BASE}/refunds`, { method: "POST", headers: headers(), body: JSON.stringify({
      charge_id: i.providerRef, amount: i.amountMinor / 100, currency: i.currency, reason: i.reason ?? "requested_by_customer" }) });
    const j = await r.json();
    if (!r.ok || !j.id) throw new Error(`Tap refund failed: ${r.status}`);
    return { refundRef: j.id };
  },
};
