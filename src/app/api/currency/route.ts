import { z } from "zod";
import { cookies } from "next/headers";
import { route, body, ok } from "@/lib/http";
import { CURRENCY_COOKIE } from "@/lib/pricing/currency";
import { currencySchema } from "@/lib/validation/schemas";
export const POST = route(async (req) => {
  const { currency } = await body(req, z.object({ currency: currencySchema }));
  (await cookies()).set(CURRENCY_COOKIE, currency, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 365, path: "/" });
  return ok({ currency });
});
