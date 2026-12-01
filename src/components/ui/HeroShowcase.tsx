"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { SERVICES } from "@/lib/site";
import { ServicePhoto } from "@/components/ui/ServicePhoto";

export function HeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const prefersReducedMotion = useReducedMotion();
  const activeService = SERVICES[activeIndex];
  const Icon = activeService.icon;
  const isAutoPlaying = autoPlay && !prefersReducedMotion;

  useEffect(() => {
    if (!autoPlay || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % SERVICES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [activeIndex, autoPlay, prefersReducedMotion]);

  return (
    <div
      className="mx-auto w-full max-w-[540px] rounded-[1.5rem] border border-white/10 bg-gradient-to-br from-[#0a1525] via-[#08101c] to-[#082a2c] p-3 shadow-[0_24px_70px_rgba(3,10,20,.36)] sm:p-4"
      role="region"
      aria-label="Explore Solvexta services"
    >
      <div className="flex items-center justify-between gap-2 pb-3">
        <span className="rounded-md border border-white/10 bg-black/25 px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#cbd5e1] sm:text-[10px]">
          Explore our services
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoPlay((playing) => !playing)}
            aria-label={isAutoPlaying ? "Pause service autoplay" : "Play service autoplay"}
            aria-pressed={isAutoPlaying}
            disabled={prefersReducedMotion === true}
            title={prefersReducedMotion ? "Disabled by your reduced motion setting" : undefined}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-black/25 px-2 py-1.5 text-[9px] font-medium text-[#cbd5e1] transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 sm:text-[10px]"
          >
            {isAutoPlaying ? <Pause className="h-3 w-3" aria-hidden="true" /> : <Play className="h-3 w-3" aria-hidden="true" />}
            Auto-play
          </button>
          <span className="rounded-md border border-cyan-400/20 bg-cyan-400/10 px-2 py-1.5 text-[9px] font-semibold tracking-wider text-cyan-300 sm:text-[10px]" aria-hidden="true">
            {String(activeIndex + 1).padStart(2, "0")} / {String(SERVICES.length).padStart(2, "0")}
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.article
          key={activeService.slug}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: "easeOut" }}
          aria-live="off"
        >
          <div className="relative">
            <ServicePhoto slug={activeService.slug} className="aspect-[16/8] rounded-xl" />
            <span className="absolute bottom-2.5 left-2.5 rounded bg-black/65 px-2 py-1 text-[8px] font-medium uppercase tracking-[0.12em] text-white/80 sm:text-[9px]">
              Featured capability {activeService.number}
            </span>
          </div>

          <div className="flex items-start gap-3 px-1 pb-1 pt-4 sm:gap-4 sm:pt-5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-cyan-300">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#94a3b8]">
                Studio {activeService.number} · {activeService.tab}
              </p>
              <h2 className="mt-1 text-lg font-semibold leading-tight text-white sm:text-xl">{activeService.name}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#cbd5e1] sm:text-[13px]">{activeService.short}</p>
              <Link
                href={`/services/${activeService.slug}`}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 transition hover:text-white"
              >
                Explore this service <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.article>
      </AnimatePresence>

      <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-3 sm:grid-cols-3" aria-label="Choose a service">
        {SERVICES.map((service, index) => {
          const ServiceIcon = service.icon;
          const selected = index === activeIndex;
          return (
            <button
              key={service.slug}
              type="button"
              aria-label={service.name}
              aria-pressed={selected}
              onClick={() => setActiveIndex(index)}
              className={`flex min-h-8 items-center gap-1.5 rounded-md border px-2 py-1.5 text-left text-[9px] font-medium transition sm:gap-2 sm:px-2.5 sm:text-[10px] ${
                selected
                  ? "border-cyan-400/50 bg-cyan-400/10 text-cyan-200"
                  : "border-transparent bg-white/[0.03] text-[#cbd5e1] hover:border-white/10 hover:bg-white/[0.07] hover:text-white"
              }`}
            >
              <ServiceIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{service.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
