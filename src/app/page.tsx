import Link from "next/link";
import { ArrowUpRight, Globe2, Layers3, Workflow } from "lucide-react";
import { Btn, SectionHead } from "@/components/ui/Btn";
import { Reveal } from "@/components/ui/Reveal";
import { HeroShowcase } from "@/components/ui/HeroShowcase";
import { ServiceCard } from "@/components/site/ServiceCard";
import { PackageCard } from "@/components/site/PackageCard";
import { FaqList } from "@/components/site/FaqList";
import { getCatalogue } from "@/lib/pricing/catalogue";
import { resolveCurrency } from "@/lib/pricing/server";
import { getFaqs, getPortfolio, getTestimonials } from "@/lib/content";
import { SERVICES, PROCESS, SINCE_YEAR } from "@/lib/site";

export default async function Home() {
  const currency = await resolveCurrency();
  const [catalogue, work, testimonials, faqs] = await Promise.all([getCatalogue(currency), getPortfolio(3), getTestimonials(), getFaqs()]);
  const price = (slug: string) => catalogue.find((s) => s.slug === slug)?.startingPrice?.formatted ?? null;
  const preview = catalogue.find((s) => s.slug === "social-media-management");
  const strip = [
    ...(SINCE_YEAR ? [{ title: `Projects since ${SINCE_YEAR}`, text: "Built through real client work", icon: Workflow }] : []),
    { title: "Six core services", text: "One team across every discipline", icon: Layers3 },
    { title: "International focus", text: "Supporting clients across markets", icon: Globe2 },
    { title: "End-to-end support", text: "From first idea to final delivery", icon: Workflow },
  ];

  return (<>
    <section className="wrap grid items-center gap-12 pb-20 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
      <div>
        <p className="eyebrow">Independent digital agency{SINCE_YEAR ? ` · Est. ${SINCE_YEAR}` : ""}</p>
        <h1 className="mt-5 text-[2.5rem] font-extrabold leading-[1.04] sm:text-5xl lg:text-[3.6rem]">Good Ideas Deserve Great <span className="text-cobalt">Digital Experiences.</span></h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate">From creative design and professional websites to digital marketing and social media, we help ambitious businesses turn ideas into meaningful digital growth.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Btn href="/services">Explore Our Services</Btn><Btn href="/contact" variant="outline" arrow={false}>Let&apos;s Talk About Your Project</Btn></div>
        <p className="mt-8 text-sm text-muted">Creative thinking. Thoughtful execution. Real collaboration.</p>
      </div>
      <HeroShowcase />
    </section>

    <section aria-label="At a glance" className="border-y border-line bg-white">
      <div className="wrap py-3 md:py-4">
        <div className={`grid divide-y divide-line md:divide-x md:divide-y-0 ${strip.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4"}`}>
          {strip.map(({ title, text, icon: Icon }) => (
            <div key={title} className="flex items-center gap-3 px-2 py-3 md:px-5 md:py-4 lg:px-7">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-cobalt/15 bg-softblue text-cobalt">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-navy">{title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="wrap py-24"><Reveal><SectionHead label="What we do" title="Everything you need to move forward." text="One creative partner for the digital work that matters." /></Reveal>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{SERVICES.map((s, i) => <Reveal key={s.slug} delay={i * 0.05}><ServiceCard meta={s} startingPrice={price(s.slug)} /></Reveal>)}</div></section>

    {work.length > 0 && <section className="bg-stone py-24"><div className="wrap"><div className="flex items-end justify-between gap-6"><SectionHead label="Selected work" title="Good work speaks for itself." />
      <Link href="/portfolio" className="hidden items-center gap-1 text-sm font-medium text-cobalt sm:flex">All projects <ArrowUpRight className="h-4 w-4" /></Link></div>
      <div className="mt-12 grid gap-5 md:grid-cols-3">{work.map((p) => (
        <article key={p.id} className="card overflow-hidden"><div className="aspect-[4/3] bg-softblue">{p.image_path && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image_path} alt={p.title} loading="lazy" className="h-full w-full object-cover" />}</div>
          <div className="p-5"><p className="eyebrow">{p.services?.name}</p><h3 className="mt-1.5 text-lg font-semibold">{p.title}</h3>{p.summary && <p className="mt-2 text-sm text-slate">{p.summary}</p>}</div></article>))}</div></div></section>}

    <section className="wrap grid gap-14 py-24 lg:grid-cols-[1fr_1.1fr]">
      <Reveal><SectionHead label="Why Solvexta" title="More than a service provider. A creative partner." text="We start with your business goal, then recommend the solution, not the other way around." /></Reveal>
      <div className="divide-y divide-line border-y border-line">{[
        ["One Partner, Multiple Solutions", "No need to coordinate with several different providers for your digital requirements."],
        ["Quality Without Unnecessary Complexity", "Professional solutions with transparent packages."],
        ["Clear Communication", "Know what is happening, what comes next, and when to expect delivery."],
        ["Designed Around Your Goals", "We understand the business objective before recommending the solution."]].map(([t, d], i) => (
        <Reveal key={t} delay={i * 0.05}><div className="grid grid-cols-[3rem_1fr] gap-2 py-6"><span className="font-heading font-bold text-cobalt">0{i + 1}</span><div><h3 className="text-lg font-semibold">{t}</h3><p className="mt-1 text-slate">{d}</p></div></div></Reveal>))}</div>
    </section>

    <section className="border-y border-line bg-white py-24"><div className="wrap"><Reveal><SectionHead label="How we work" title="Simple process. Thoughtful execution." /></Reveal>
      <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6"><div className="absolute left-0 right-0 top-[11px] hidden h-px bg-line md:block" aria-hidden />
        {PROCESS.map((p, i) => <li key={p.n} className="relative"><Reveal delay={i * 0.08}><span className="relative z-10 grid h-6 w-6 place-items-center rounded-full bg-cobalt text-[10px] font-bold text-white">{i + 1}</span>
          <h3 className="mt-5 text-lg font-semibold">{p.n} {p.t}</h3><p className="mt-1.5 text-sm text-slate">{p.d}</p></Reveal></li>)}</ol></div></section>

    {preview && <section className="wrap py-24"><Reveal><SectionHead label="Pricing" title="Professional services. Clear pricing." text="Explore the three Social Media Management packages, shown in your selected currency." /></Reveal>
      <div className="mt-14 grid gap-6 md:grid-cols-3">{preview.packages.map((p) => <PackageCard key={p.id} pkg={p} serviceSlug={preview.slug} />)}</div>
      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl bg-softblue p-6 sm:flex-row sm:items-center"><p className="font-medium text-navy">Looking for something different? Let&apos;s create a package around your needs.</p><Btn href="/get-a-quote">Request a Custom Quote</Btn></div></section>}

    {testimonials.length > 0 && <section className="bg-stone py-24"><div className="wrap"><SectionHead label="Testimonials" title="Built on good collaboration." />
      <div className="mt-12 grid gap-5 md:grid-cols-3">{testimonials.map((t) => <figure key={t.id} className="card p-6"><blockquote className="leading-relaxed">&ldquo;{t.body}&rdquo;</blockquote><figcaption className="mt-4 text-sm"><b className="text-navy">{t.author_name}</b>{t.author_title && <span className="text-slate"> · {t.author_title}</span>}</figcaption></figure>)}</div></div></section>}

    <section className="wrap grid gap-12 py-24 lg:grid-cols-[1fr_1.6fr]"><SectionHead label="FAQ" title="Questions before we get started?" /><FaqList items={faqs.slice(0, 8)} /></section>

    <section className="wrap"><div className="rounded-3xl bg-softblue px-8 py-16 text-center md:px-16"><h2 className="mx-auto max-w-2xl text-3xl font-extrabold md:text-4xl">Have something in mind? Let&apos;s make it happen.</h2>
      <p className="mx-auto mt-4 max-w-lg text-slate">Tell us what you&apos;re building, and let&apos;s explore how Solvexta can help.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Btn href="/get-a-quote">Start Your Project</Btn><Btn href="/contact" variant="outline" arrow={false}>Contact Us</Btn></div></div></section>
  </>);
}
