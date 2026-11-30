import "server-only";
import { cookies, headers } from "next/headers";
import { CURRENCY_COOKIE, countryFromHeaders, currencyForCountry, isCurrency, type Currency } from "./currency";
/** Cookie choice > geolocation default > USD. */
export async function resolveCurrency(): Promise<Currency> {
  const c = (await cookies()).get(CURRENCY_COOKIE)?.value;
  if (isCurrency(c)) return c;
  return currencyForCountry(countryFromHeaders(await headers()));
}
