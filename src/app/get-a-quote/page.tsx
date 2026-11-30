import type { Metadata } from "next";
import { QuoteForm } from "@/components/site/QuoteForm";
import { getCatalogue } from "@/lib/pricing/catalogue";
import { resolveCurrency } from "@/lib/pricing/server";
export const metadata: Metadata = { title: "Get a Quote", description: "Tell us about your project and get a personalised quotation." };
export default async function QuotePage({ searchParams }: { searchParams: Promise<{ service?: string; package?: string; custom?: string }> }) {
  const sp = await searchParams; const cat = await getCatalogue(await resolveCurrency());
  const services = cat.map((s) => ({ slug: s.slug, name: s.name, packages: s.packages.map((p) => ({ id: p.id, name: p.name, price: p.price ? `${p.price.formatted} ${p.billing === "monthly" ? "/ month" : ""}` : "Custom quote" })) }));
  return <div className="wrap max-w-3xl py-14"><p className="eyebrow">Start your project</p><h1 className="mt-4 text-4xl font-extrabold leading-[1.08] md:text-5xl">Get a quote</h1>
    <p className="mt-4 text-lg text-slate">No account needed. Takes about three minutes.</p><div className="mt-10"><QuoteForm services={services} initialService={sp.service} initialPackage={sp.package} initialCustom={sp.custom === "1"} /></div></div>;
}
