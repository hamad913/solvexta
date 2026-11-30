import type { Metadata } from "next";
import { ServiceBrowser } from "@/components/site/ServiceBrowser";
import { getCatalogue } from "@/lib/pricing/catalogue";
import { resolveCurrency } from "@/lib/pricing/server";
export const metadata: Metadata = { title: "Services", description: "Six core digital disciplines under one roof: CV writing, social media, websites, video, marketing and UI/UX." };
export default async function ServicesPage() {
  const cat = await getCatalogue(await resolveCurrency());
  const prices = Object.fromEntries(cat.map((s) => [s.slug, s.startingPrice?.formatted ?? null]));
  return (<div className="wrap py-14"><p className="eyebrow">Services hub</p>
    <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-[1.08] md:text-5xl">Six core disciplines. One creative partner.</h1>
    <p className="mt-5 max-w-2xl text-lg text-slate">Explore each studio, compare what&apos;s included, and start with a package or a custom project.</p>
    <div className="mt-10"><ServiceBrowser prices={prices} /></div></div>);
}
