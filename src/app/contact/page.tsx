import type { Metadata } from "next";
import { ContactForm } from "@/components/site/ContactForm";
import { BRAND } from "@/lib/site";
export const metadata: Metadata = { title: "Contact" };
export default function Contact() {
  return (<div className="wrap grid gap-12 py-14 lg:grid-cols-[1fr_1.2fr]"><div><p className="eyebrow">Contact</p><h1 className="mt-4 text-4xl font-extrabold leading-[1.08] md:text-5xl">Talk to our team.</h1>
    <p className="mt-5 text-lg text-slate">Tell us what you&apos;re building and we&apos;ll point you to the right service and package.</p>
    <ul className="mt-8 space-y-3 text-[15px]"><li className="font-semibold text-navy">{BRAND.owner}</li><li>KSA: <a className="text-cobalt" href={`tel:${BRAND.ksa}`}>{BRAND.ksa}</a></li><li>Pakistan: <a className="text-cobalt" href={`tel:${BRAND.pakistan}`}>{BRAND.pakistan}</a></li>
      <li><a className="text-cobalt" href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a></li></ul></div><ContactForm /></div>);
}
