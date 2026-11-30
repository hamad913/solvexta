import type { Currency } from "@/lib/pricing/currency";
export type RemoteStatus = "paid" | "failed" | "pending" | "cancelled";
export interface PaymentGateway {
  id: "tap" | "manual";
  /** Create a hosted-checkout session. We never see or store card data. */
  createSession(i: { orderRef: string; amountMinor: number; currency: Currency; customer: { email: string; name?: string | null };
    description: string; returnUrl: string; webhookUrl: string }): Promise<{ redirectUrl: string | null; providerRef: string; instructions?: string }>;
  /** Parse an incoming webhook body. The body is only a hint: authority comes from fetchPayment. */
  parseWebhook(raw: string, headers: Headers): { eventId: string; providerRef: string; payload: unknown } | null;
  /** Server-to-server lookup of the real payment state. */
  fetchPayment(providerRef: string): Promise<{ status: RemoteStatus; amountMinor: number; currency: string }>;
  refund?(i: { providerRef: string; amountMinor: number; currency: Currency; reason?: string }): Promise<{ refundRef: string }>;
}
