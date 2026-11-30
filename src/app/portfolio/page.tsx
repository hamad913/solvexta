import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { Btn } from "@/components/ui/Btn";
import { getPortfolio } from "@/lib/content";
export const metadata: Metadata = { title: "Our Work", description: "Selected projects from Solvexta." };
export default async function PortfolioPage() {
  const items = await getPortfolio();
  return (<div className="wrap py-14"><p className="eyebrow">Selected work</p><h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-[1.08] md:text-5xl">Work that solves problems and scales brands.</h1>
    {items.length === 0 ? (
      <div className="card mt-12 p-10 text-center md:p-16"><h2 className="text-2xl font-semibold">Our case studies are on the way</h2>
        <p className="mx-auto mt-3 max-w-md text-slate">We only publish real, approved projects. Start yours and it could be the next one featured here.</p><Btn href="/get-a-quote" className="mt-6">Start your project</Btn></div>
    ) : (
      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{items.map((p) => (
        <article key={p.id} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-lift">
          <div className="aspect-[4/3] overflow-hidden bg-softblue">{p.image_path && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image_path} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />}</div>
          <div className="p-5"><p className="eyebrow">{p.services?.name}</p><h2 className="mt-1.5 text-lg font-semibold">{p.title}</h2>{p.summary && <p className="mt-2 text-sm text-slate">{p.summary}</p>}
            {p.project_url && <a href={p.project_url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-cobalt">View project <ArrowUpRight className="h-4 w-4" /></a>}</div></article>))}</div>)}
  </div>);
}
