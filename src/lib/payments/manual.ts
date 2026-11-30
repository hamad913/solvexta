import type { PaymentGateway } from "./gateway";
/** Bank transfer / manual invoice. Staff confirm receipt from the admin dashboard. */
export const manualGateway: PaymentGateway = {
  id: "manual",
  async createSession(i) { return { redirectUrl: null, providerRef: `manual-${i.orderRef}` }; },
  parseWebhook() { return null; },
  async fetchPayment() { return { status: "pending", amountMinor: 0, currency: "" }; },
};
