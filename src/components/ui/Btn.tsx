import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
const V = {
  primary: "bg-cobalt text-white hover:bg-cobalt-dark shadow-sm",
  outline: "border border-navy/15 bg-white text-navy hover:border-cobalt hover:text-cobalt",
  ghost: "text-cobalt hover:bg-softblue",
  dark: "bg-navy text-white hover:bg-charcoal",
};
export function Btn({ href, children, variant = "primary", arrow = true, className }: { href: string; children: React.ReactNode; variant?: keyof typeof V; arrow?: boolean; className?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition active:scale-[.98]", V[variant], className)}>
      {children}{arrow && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />}
    </Link>
  );
}
export function SectionHead({ label, title, text, className }: { label: string; title: string; text?: string; className?: string }) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <p className="eyebrow">{label}</p>
      <h2 className="mt-3 text-3xl font-extrabold leading-[1.1] md:text-[2.5rem]">{title}</h2>
      {text && <p className="mt-4 text-[17px] leading-relaxed text-slate">{text}</p>}
    </div>
  );
}
