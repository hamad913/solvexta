import { ChevronDown } from "lucide-react";
export function FaqList({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f) => (
        <details key={f.question} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-heading text-lg font-semibold text-navy [&::-webkit-details-marker]:hidden">
            {f.question}<ChevronDown className="h-5 w-5 shrink-0 text-slate transition-transform duration-200 group-open:rotate-180" aria-hidden /></summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-slate">{f.answer}</p>
        </details>))}
    </div>
  );
}
