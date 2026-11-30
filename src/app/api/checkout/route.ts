import { route, body, ok } from "@/lib/http";
import { limit } from "@/lib/security/rate-limit";
import { getUser } from "@/lib/security/auth";
import { checkoutSchema } from "@/lib/validation/schemas";
import { createOrderAndSession } from "@/lib/orders/create-order";
import { resolveCurrency } from "@/lib/pricing/server";
/** Accepts only IDs. Price, currency (for packages: the visitor's currency) and totals are computed server-side. */
export const POST = route(async (req) => {
  limit(req, "checkout", 10, 10 * 60_000);
  const i = await body(req, checkoutSchema);
  const user = await getUser();
  const currency = i.currency ?? (await resolveCurrency());
  return ok(await createOrderAndSession({ ...i, currency, userId: user?.id, userEmail: user?.email }), 201);
});
