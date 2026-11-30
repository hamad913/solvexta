import "server-only";
import { supabaseServer } from "@/lib/supabase/server";
import { formatMoney } from "./money";
import type { Currency } from "./currency";

export type PackageView = {
  id: string; slug: string; name: string; description: string | null; deliveryTime: string | null;
  revisionLimit: number | null; billing: "one_time" | "monthly"; recommended: boolean; features: string[];
  price: { amountMinor: number; compareAtMinor: number | null; formatted: string } | null; // null => "Get a quote"
};
export type ServiceView = {
  id: string; slug: string; name: string; description: string | null; overview: string | null; icon: string | null;
  imagePath: string | null; startingPrice: { amountMinor: number; formatted: string } | null; packages: PackageView[];
};
const SELECT = `id,slug,name,short_description,overview,icon,image_path,sort_order,
  service_packages(id,slug,name,short_description,delivery_time,revision_limit,billing,is_recommended,sort_order,
    package_prices(currency,amount_minor,compare_at_minor), package_features(label,sort_order))`;

function shape(s: any, currency: Currency): ServiceView {
  const packages: PackageView[] = (s.service_packages ?? [])
    .sort((a: any, b: any) => a.sort_order - b.sort_order)
    .map((p: any) => {
      const row = (p.package_prices ?? []).find((x: any) => x.currency === currency);
      return {
        id: p.id, slug: p.slug, name: p.name, description: p.short_description, deliveryTime: p.delivery_time,
        revisionLimit: p.revision_limit, billing: p.billing, recommended: p.is_recommended,
        features: (p.package_features ?? []).sort((a: any, b: any) => a.sort_order - b.sort_order).map((f: any) => f.label),
        price: row ? { amountMinor: Number(row.amount_minor), compareAtMinor: row.compare_at_minor ? Number(row.compare_at_minor) : null,
          formatted: formatMoney(Number(row.amount_minor), currency) } : null,
      };
    });
  const prices = packages.flatMap((p) => (p.price ? [p.price.amountMinor] : []));
  const min = prices.length ? Math.min(...prices) : null;
  return { id: s.id, slug: s.slug, name: s.name, description: s.short_description, overview: s.overview, icon: s.icon, imagePath: s.image_path,
    startingPrice: min === null ? null : { amountMinor: min, formatted: formatMoney(min, currency) }, packages };
}
/** Uses the RLS-bound client, so only active services/packages are ever visible. */
export async function getCatalogue(currency: Currency): Promise<ServiceView[]> {
  const db = await supabaseServer();
  const { data, error } = await db.from("services").select(SELECT).eq("is_active", true).order("sort_order");
  if (error) throw error;
  return (data ?? []).map((s) => shape(s, currency));
}
export async function getService(slug: string, currency: Currency): Promise<ServiceView | null> {
  const db = await supabaseServer();
  const { data, error } = await db.from("services").select(SELECT).eq("slug", slug).eq("is_active", true).maybeSingle();
  if (error) throw error;
  return data ? shape(data, currency) : null;
}
