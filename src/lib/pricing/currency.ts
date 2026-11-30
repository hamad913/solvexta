export const CURRENCIES = ["USD", "AED"] as const;
export type Currency = (typeof CURRENCIES)[number];
export const DEFAULT_CURRENCY: Currency = "AED";
export const CURRENCY_COOKIE = "svx_currency";
const GCC = new Set(["AE", "SA", "QA", "KW", "BH", "OM"]); // GCC (incl. UAE) -> AED, everything else -> USD
export const isCurrency = (v: unknown): v is Currency => v === "USD" || v === "AED";
export function currencyForCountry(cc?: string | null): Currency { return cc && GCC.has(cc.toUpperCase()) ? "AED" : "USD"; }
/** Country from the edge network header (Cloudflare or Vercel): no third-party lookup, nothing logged. */
export function countryFromHeaders(h: Headers): string | null {
  const c = h.get("cf-ipcountry") ?? h.get("x-vercel-ip-country");
  return c && /^[A-Za-z]{2}$/.test(c) ? c.toUpperCase() : null;
}
