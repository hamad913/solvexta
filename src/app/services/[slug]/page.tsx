import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check, Info } from "lucide-react";
import { Btn, SectionHead } from "@/components/ui/Btn";
import { ServicePhoto } from "@/components/ui/ServicePhoto";
import { PackageCard } from "@/components/site/PackageCard";
import { getService } from "@/lib/pricing/catalogue";
import { resolveCurrency } from "@/lib/pricing/server";
import { SERVICES, serviceMeta, PROCESS } from "@/lib/site";
export const generateStaticParams = () => SERVICES.map((s) => ({ slug: s.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const m = serviceMeta((await params).slug); return m ? { title: m.name, description: m.short } : {};
}
export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const meta = serviceMeta(slug); if (!meta) notFound();
  const svc = await getService(slug, await resolveCurrency()); if (!svc) notFound();
  return (<>
    <section className="wrap grid items-center gap-12 py-16 lg:grid-cols-[1.1fr_1fr]">
      <div><p className="eyebrow">Studio {meta.number} · {meta.name}</p><h1 className="mt-4 text-4xl font-extrabold leading-[1.08] md:text-5xl">{meta.headline}</h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate">{meta.overview}</p>
        <div className="mt-8 flex flex-wrap gap-3"><Btn href="#packages">See packages</Btn><Btn href={`/get-a-quote?service=${slug}`} variant="outline" arrow={false}>Get a free quote</Btn></div></div>
      <ServicePhoto slug={meta.slug} className="w-full rounded-2xl" />
    </section>
    <section className="border-y border-line bg-white py-16"><div className="wrap grid gap-10 md:grid-cols-[1fr_2fr]"><SectionHead label="Benefits" title="What you get" />
      <ul className="grid gap-4 sm:grid-cols-2">{meta.benefits.map((b) => <li key={b} className="flex gap-3 rounded-lg bg-ivory p-4"><Check className="mt-0.5 h-5 w-5 shrink-0 text-cobalt" aria-hidden />{b}</li>)}</ul></div></section>
    <section id="packages" className="wrap scroll-mt-20 py-20"><SectionHead label="Packages" title={`${meta.name} packages`} text="Prices shown in your selected currency. Switch currency any time from the header." />
      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{svc.packages.map((p) => <PackageCard key={p.id} pkg={p} serviceSlug={slug} />)}</div>
      <div className="mt-8 rounded-xl bg-softblue p-6"><p className="font-medium text-navy">Not sure which package suits your needs? Tell us about your project and get a personalized quotation.</p><Btn href={`/get-a-quote?service=${slug}&custom=1`} className="mt-4">Request a custom quote</Btn></div>
      {meta.notes.length > 0 && <div className="mt-6 space-y-2 rounded-xl border border-line bg-white p-6 text-sm text-slate">{meta.notes.map((n) => <p key={n} className="flex gap-2.5"><Info className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden />{n}</p>)}</div>}
    </section>
    {meta.addons.length > 0 && <section className="border-y border-line bg-white py-16"><div className="wrap"><SectionHead label="Add-ons" title="Extend your package" />
      <div className="mt-8 flex flex-wrap gap-2.5">{meta.addons.map((a) => <span key={a} className="rounded-full border border-line bg-ivory px-4 py-2 text-sm font-medium">{a}</span>)}</div></div></section>}
    <section className="wrap py-20"><SectionHead label="Process" title="How it works" /><ol className="mt-10 grid gap-6 md:grid-cols-4">{PROCESS.map((p) => <li key={p.n}><span className="font-heading text-sm font-bold text-cobalt">{p.n}</span><h3 className="mt-2 text-lg font-semibold">{p.t}</h3><p className="mt-1 text-sm text-slate">{p.d}</p></li>)}</ol>
      <div className="mt-12"><Btn href={`/get-a-quote?service=${slug}`}>Get started</Btn></div></section>
  </>);
}
