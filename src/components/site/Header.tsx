"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, X, ArrowUpRight, LockKeyhole } from "lucide-react";
import { NAV, SERVICES } from "@/lib/site";
import type { Currency } from "@/lib/pricing/currency";
import { CurrencySelector } from "./CurrencySelector";
import { cn } from "@/lib/utils";

export function Logo({ light = false, priority = false }: { light?: boolean; priority?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Solvexta home">
      {light ? (
        <>
          <svg className="h-8 w-8 shrink-0" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M4 3h10l22 34H26L4 3Z" fill="#315BFF" />
            <path d="M36 3H26L4 37h10L36 3Z" fill="#5879FF" />
          </svg>
          <span className="font-heading text-[17px] font-semibold tracking-[0.16em] text-white">
            SOLVE<span className="text-[#315BFF]">X</span>TA
          </span>
        </>
      ) : (
        <Image src="/solvexta-heading-logo.png" alt="" width={1445} height={299} className="h-10 w-auto mix-blend-multiply" priority={priority} />
      )}
    </Link>
  );
}
export function Header({ currency }: { currency: Currency }) {
  const path = usePathname(); const [scrolled, setScrolled] = useState(false); const [mega, setMega] = useState(false); const [mobile, setMobile] = useState(false);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 12); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => { setMega(false); setMobile(false); }, [path]);
  useEffect(() => { document.body.style.overflow = mobile ? "hidden" : ""; }, [mobile]);
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <header className={cn("sticky top-0 z-50 border-b transition-all", scrolled ? "border-line bg-ivory/90 backdrop-blur" : "border-transparent bg-ivory")} onMouseLeave={() => setMega(false)}>
      <div className={cn("wrap flex items-center justify-between transition-all", scrolled ? "h-14" : "h-[72px]")}>
        <Logo priority />
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => n.mega ? (
            <button key={n.href} type="button" aria-expanded={mega} aria-haspopup="true" onMouseEnter={() => setMega(true)} onFocus={() => setMega(true)} onClick={() => setMega((v) => !v)}
              className={cn("flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition hover:text-cobalt", active(n.href) || mega ? "text-cobalt" : "text-charcoal")}>
              {n.label}<ChevronDown className={cn("h-3.5 w-3.5 transition-transform", mega && "rotate-180")} aria-hidden /></button>
          ) : (
            <Link key={n.href} href={n.href} onMouseEnter={() => setMega(false)} aria-current={active(n.href) ? "page" : undefined}
              className={cn("rounded-md px-3 py-2 text-sm font-medium transition hover:text-cobalt", active(n.href) ? "text-cobalt" : "text-charcoal")}>{n.label}</Link>))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <CurrencySelector current={currency} />
          <Link href="/admin/sign-in" aria-label="Admin sign in" title="Admin sign in" className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-slate transition hover:text-cobalt">
            <LockKeyhole className="h-4 w-4" aria-hidden="true" />Admin
          </Link>
          <Link href="/get-a-quote" className="rounded-lg bg-cobalt px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cobalt-dark active:scale-[.98]">Get a Quote</Link>
        </div>
        <button type="button" className="rounded-md p-2 lg:hidden" aria-label={mobile ? "Close menu" : "Open menu"} aria-expanded={mobile} onClick={() => setMobile((v) => !v)}>
          {mobile ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}</button>
      </div>

      <AnimatePresence>
        {mega && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}
            className="absolute inset-x-0 top-full hidden border-b border-line bg-white shadow-lift lg:block">
            <div className="wrap grid grid-cols-[1fr_280px] gap-8 py-6">
              <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                {SERVICES.map((s) => (
                  <Link key={s.slug} href={`/services/${s.slug}`} className="group flex gap-3 rounded-lg p-3 transition hover:bg-softblue">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-softblue text-cobalt group-hover:bg-white"><s.icon className="h-[18px] w-[18px]" /></span>
                    <span><span className="block text-sm font-semibold text-navy">{s.name}</span><span className="block text-[13px] leading-snug text-slate">{s.short}</span></span>
                  </Link>))}
              </div>
              <div className="flex flex-col justify-between rounded-xl bg-stone p-5">
                <div><p className="eyebrow">Need something custom?</p><p className="mt-2 text-sm text-slate">Tell us about your project and get a personalised quotation.</p></div>
                <Link href="/get-a-quote" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cobalt">Request a custom quote <ArrowUpRight className="h-4 w-4" /></Link>
              </div>
            </div>
          </motion.div>)}
      </AnimatePresence>

      {mobile && (
        <div className="fixed inset-x-0 bottom-0 top-[72px] overflow-y-auto bg-ivory px-5 pb-10 pt-4 lg:hidden">
          <nav aria-label="Mobile" className="space-y-1">
            {NAV.filter((n) => !n.mega).slice(0, 1).map((n) => <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-3 text-lg font-semibold">{n.label}</Link>)}
            <p className="eyebrow px-3 pt-4">Services</p>
            {SERVICES.map((s) => <Link key={s.slug} href={`/services/${s.slug}`} className="flex items-center gap-3 rounded-lg px-3 py-3 font-medium"><s.icon className="h-5 w-5 text-cobalt" />{s.name}</Link>)}
            {NAV.filter((n) => !n.mega).slice(1).map((n) => <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-3 text-lg font-semibold">{n.label}</Link>)}
          </nav>
          <div className="mt-6 space-y-4 px-3"><CurrencySelector current={currency} />
            <Link href="/get-a-quote" className="block rounded-lg bg-cobalt px-4 py-3.5 text-center font-semibold text-white">Get a Quote</Link>
            <Link href="/admin/sign-in" className="block rounded-lg border border-line px-4 py-3 text-center text-sm font-medium text-slate transition hover:border-cobalt hover:text-cobalt">Admin sign in</Link></div>
        </div>)}
    </header>
  );
}
