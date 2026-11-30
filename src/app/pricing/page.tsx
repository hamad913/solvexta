import type { Metadata } from "next";
import { PricingBrowser } from "@/components/site/PricingBrowser";
import { CurrencySelector } from "@/components/site/CurrencySelector";
import { Btn } from "@/components/ui/Btn";
import { getCatalogue } from "@/lib/pricing/catalogue";
import { resolveCurrency } from "@/lib/pricing/server";
export const metadata: Metadata = { title: "Pricing & Packages", description: "Straightforward packages for CVs, social media, websites, video, marketing and UI/UX, in USD or AED." };
export default async function PricingPage() {
  const currency = await resolveCurrency(); const services = await getCatalogue(currency);
  return (<div className="wrap py-14">
    <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end"><div><p className="eyebrow">Pricing catalogue</p>
      <h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-[1.08] md:text-5xl">Find the right solution for <span className="text-cobalt">your next move.</span></h1>
      <p className="mt-5 max-w-xl text-lg text-slate">Straightforward packages designed around real business needs.</p></div>
      <div><p className="eyebrow mb-2">Currency</p><CurrencySelector current={currency} /></div></div>
    <div className="mt-12"><PricingBrowser services={services} /></div>
    <div className="mt-20 flex flex-col items-start justify-between gap-5 rounded-2xl bg-softblue p-8 sm:flex-row sm:items-center"><div><h2 className="text-xl font-extrabold">Need something different?</h2><p className="mt-1 text-slate">Tell us about your project and get a personalised quotation.</p></div><Btn href="/get-a-quote">Request a custom quote</Btn></div>
  </div>);
}
