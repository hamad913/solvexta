import Link from "next/link";
import { SERVICES, BRAND } from "@/lib/site";
import { Logo } from "./Header";
import { CurrencySelector } from "./CurrencySelector";
import type { Currency } from "@/lib/pricing/currency";
const col = "space-y-2.5 text-sm text-white/70 [&_a:hover]:text-white [&_a]:transition";
export function Footer({ currency }: { currency: Currency }) {
  return (
    <footer className="mt-24 bg-navy text-white">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div><Logo light /><p className="mt-4 max-w-xs text-sm text-white/70">{BRAND.tagline}</p>
          <p className="mt-3 max-w-xs text-sm text-white/60">An international digital services agency for individuals, startups and growing businesses.</p>
          <div className="mt-6"><CurrencySelector current={currency} className="[&_button]:text-white/70 [&>button[aria-pressed=true]]:bg-white [&>button[aria-pressed=true]]:text-navy border-white/20 bg-transparent" /></div></div>
        <div><p className="eyebrow !text-white/50">Services</p><ul className={`mt-4 ${col}`}>{SERVICES.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}>{s.name}</Link></li>)}</ul></div>
        <div><p className="eyebrow !text-white/50">Company</p><ul className={`mt-4 ${col}`}>
          {[["/about", "About Solvexta"], ["/services", "Our Services"], ["/portfolio", "Our Work"], ["/pricing", "Pricing"], ["/faq", "FAQs"], ["/get-a-quote", "Get a Quote"], ["/contact", "Contact Us"]].map(([h, l]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul></div>
        <div><p className="eyebrow !text-white/50">Contact</p><ul className={`mt-4 ${col}`}>
          <li className="font-medium text-white">{BRAND.owner}</li>
          <li>KSA: <a href={`tel:${BRAND.ksa}`}>{BRAND.ksa}</a></li>
          <li>Pakistan: <a href={`tel:${BRAND.pakistan}`}>{BRAND.pakistan}</a></li>
          <li><a href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></li></ul></div>
      </div>
      <div className="border-t border-white/10"><div className="wrap flex flex-col justify-between gap-2 py-5 text-xs text-white/50 sm:flex-row"><p>© 2026 Solvexta. All Rights Reserved.</p><p>Serving clients internationally · Prices shown in {currency}</p></div></div>
    </footer>
  );
}
