import Link from "next/link";
import { Check } from "lucide-react";
import type { PackageView } from "@/lib/pricing/catalogue";
import { cn } from "@/lib/utils";
export function PackageCard({ pkg, serviceSlug }: { pkg: PackageView; serviceSlug: string }) {
  const href = `/get-a-quote?service=${serviceSlug}&package=${pkg.id}`;
  return (
    <div className={cn("card relative flex flex-col p-6", pkg.recommended && "border-cobalt ring-1 ring-cobalt/30")}>
      {pkg.recommended && <span className="absolute -top-3 left-6 rounded-full bg-cobalt px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">Most popular</span>}
      <h3 className="text-lg font-semibold">{pkg.name}</h3>
      {pkg.description && <p className="mt-1 text-sm text-slate">{pkg.description}</p>}
      <div className="mt-5">
        {pkg.price ? (<p className="flex items-baseline gap-1.5 font-heading text-[2rem] font-semibold tracking-tight text-navy transition-all">
          {pkg.price.formatted}<span className="text-sm font-medium text-slate">{pkg.billing === "monthly" ? "/ month" : "one-time payment"}</span></p>)
          : <p className="font-heading text-2xl font-semibold text-navy">Custom quote</p>}
      </div>
      <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate">
        {pkg.deliveryTime && <div><dt className="inline font-semibold">Estimated delivery: </dt><dd className="inline">{pkg.deliveryTime}</dd></div>}
        {pkg.revisionLimit !== null && <div><dt className="inline font-semibold">{serviceSlug === "website-development" || serviceSlug === "ui-ux-design" ? "Revision rounds: " : "Revisions: "}</dt><dd className="inline">{pkg.revisionLimit}{serviceSlug === "social-media-management" ? " per content item" : serviceSlug === "video-editing" ? " per video" : ""}</dd></div>}
      </dl>
      {pkg.features.length > 0 && <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-sm">
        {pkg.features.map((f) => <li key={f} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden />{f}</li>)}</ul>}
      <Link href={href} className={cn("mt-auto rounded-lg px-4 py-3 text-center text-sm font-medium transition active:scale-[.98]",
        pkg.recommended ? "bg-cobalt text-white hover:bg-cobalt-dark" : "border border-navy/15 text-navy hover:border-cobalt hover:text-cobalt")} style={{ marginTop: pkg.features.length ? "1.75rem" : "1.5rem" }}>
        {pkg.price ? "Select package" : "Request a quote"}
      </Link>
    </div>
  );
}
