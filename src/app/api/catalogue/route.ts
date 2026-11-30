import { route, ok } from "@/lib/http";
import { getCatalogue } from "@/lib/pricing/catalogue";
import { resolveCurrency } from "@/lib/pricing/server";
/** Public read of services + packages priced in the visitor's currency. */
export const GET = route(async () => { const currency = await resolveCurrency(); return ok({ currency, services: await getCatalogue(currency) }); });
