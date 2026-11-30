import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ServiceMeta } from "@/lib/site";
import { ServicePhoto } from "@/components/ui/ServicePhoto";
export function ServiceCard({ meta, startingPrice }: { meta: ServiceMeta; startingPrice: string | null }) {
  return (
    <Link href={`/services/${meta.slug}`} className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-cobalt/40 hover:shadow-lift">
      <div className="relative">
        <ServicePhoto slug={meta.slug} className="w-full rounded-none" />
        <div className="absolute inset-x-4 top-4 flex items-center justify-between">
          <span className="rounded-md bg-navy/85 px-2.5 py-1 text-sm font-bold text-white backdrop-blur-sm">{meta.number}</span>
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/90 text-slate shadow-sm backdrop-blur-sm">
            <meta.icon className="h-5 w-5" aria-hidden />
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold">{meta.name}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate">{meta.short}</p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-4 text-sm">
          <span className="text-slate">{startingPrice ? <>From <b className="text-navy">{startingPrice}</b></> : "Custom quote"}</span>
          <span className="flex items-center gap-1 font-semibold text-cobalt">Explore <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
        </div>
      </div>
    </Link>
  );
}
