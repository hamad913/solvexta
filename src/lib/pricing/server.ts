import "server-only";
import { cookies } from "next/headers";
import { CURRENCY_COOKIE, DEFAULT_CURRENCY, isCurrency, type Currency } from "./currency";
/** A saved visitor choice wins; otherwise use AED. */
export async function resolveCurrency(): Promise<Currency> {
  const c = (await cookies()).get(CURRENCY_COOKIE)?.value;
  if (isCurrency(c)) return c;
  return DEFAULT_CURRENCY;
}
