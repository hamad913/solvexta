"use client";
import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { ServicePhoto } from "@/components/ui/ServicePhoto";
import { SERVICES } from "@/lib/site";
import { cn } from "@/lib/utils";
export function ServiceBrowser({ prices }: { prices: Record<string, string | null> }) {
  const [tab, setTab] = useState("all"); const list = SERVICES.filter((s) => tab === "all" || s.slug === tab);
  return (<>
    <div role="tablist" aria-label="Filter services" className="flex flex-wrap gap-2">
      {[{ slug: "all", tab: "All Capabilities" }, ...SERVICES].map((s) => <button key={s.slug} role="tab" aria-selected={tab === s.slug} onClick={() => setTab(s.slug)}
        className={cn("rounded-full border px-4 py-1.5 text-[13px] font-medium transition", tab === s.slug ? "border-navy bg-navy text-white" : "border-line bg-white text-slate hover:border-cobalt hover:text-cobalt")}>{s.tab}</button>)}</div>
    <div className="mt-10 space-y-6">{list.map((s) => (
      <article key={s.slug} className="card grid gap-8 p-6 md:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div><p className="eyebrow">Studio {s.number} · {s.tab}</p><h2 className="mt-3 text-2xl font-semibold md:text-3xl">{s.name}</h2><p className="mt-3 max-w-xl leading-relaxed text-slate">{s.overview}</p>
          <ul className="mt-6 grid gap-2.5 text-sm sm:grid-cols-2">{s.highlights.map((h) => <li key={h} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden />{h}</li>)}</ul>
          <div className="mt-8 flex flex-wrap items-center gap-4"><Link href={`/services/${s.slug}`} className="rounded-lg bg-cobalt px-5 py-3 text-sm font-medium text-white transition hover:bg-cobalt-dark">View packages</Link>
            <span className="text-sm text-slate">{prices[s.slug] ? <>Starts at <b className="text-navy">{prices[s.slug]}</b></> : "Custom quote"}</span></div></div>
        <ServicePhoto slug={s.slug} className="w-full aspect-[4/3] rounded-xl" />
      </article>))}</div>
  </>);
}
