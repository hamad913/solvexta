import "server-only";
import { env } from "@/lib/env";
import { ApiError } from "@/lib/http";
import type { PaymentGateway } from "./gateway";
import { tapGateway } from "./tap";
import { manualGateway } from "./manual";
// Add PayTabs / Moyasar by implementing PaymentGateway and registering here.
const registry: Record<string, PaymentGateway> = { tap: tapGateway, manual: manualGateway };
export function getGateway(id: string): PaymentGateway { const g = registry[id]; if (!g) throw new ApiError(404, "Unknown payment provider"); return g; }
export function cardGateway(): PaymentGateway | null {
  const p = env().PAYMENT_PROVIDER;
  return p === "tap" && env().TAP_SECRET_KEY ? tapGateway : null;
}
