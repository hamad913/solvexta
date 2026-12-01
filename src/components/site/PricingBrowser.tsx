"use client";
import { useState } from "react";
import { PackageCard } from "./PackageCard";
import type { ServiceView } from "@/lib/pricing/catalogue";
import { SERVICES, serviceMeta } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Info } from "lucide-react";
const TABS = [["all", "All Services"], ...SERVICES.map((service) => [service.slug, service.name])] as [string, string][];
export function PricingBrowser({ services }: { services: ServiceView[] }) {
  const [tab, setTab] = useState("all");
  const priority = new Map<string, number>(SERVICES.map((service, index) => [service.slug, index]));
  const list = services
    .filter((service) => tab === "all" || service.slug === tab)
    .sort((a, b) => (priority.get(a.slug) ?? 999) - (priority.get(b.slug) ?? 999));
  return (<>
    <div role="tablist" aria-label="Filter by service" className="flex flex-wrap gap-2">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
      className={cn("rounded-full border px-4 py-1.5 text-[13px] font-medium transition", tab === k ? "border-navy bg-navy text-white" : "border-line bg-white text-slate hover:border-cobalt hover:text-cobalt")}>{l}</button>)}</div>
    <div className="mt-12 space-y-16">{list.map((s) => (
      <section key={s.slug} aria-labelledby={`h-${s.slug}`}><div className="mb-8 flex items-baseline justify-between gap-4 border-b border-line pb-4"><h2 id={`h-${s.slug}`} className="text-2xl font-semibold">{serviceMeta(s.slug)?.number} · {s.name}</h2>
        <a href={`/services/${s.slug}`} className="text-sm font-medium text-cobalt">Details</a></div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{s.packages.map((p) => <PackageCard key={p.id} pkg={p} serviceSlug={s.slug} />)}</div>
        {(serviceMeta(s.slug)?.notes.length ?? 0) > 0 && <div className="mt-6 space-y-2 rounded-xl border border-line bg-white p-5 text-sm text-slate">
          {serviceMeta(s.slug)?.notes.map((note) => <p key={note} className="flex gap-2.5"><Info className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden />{note}</p>)}
        </div>}</section>))}</div>
  </>);
}
