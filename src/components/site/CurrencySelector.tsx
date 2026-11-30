"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Currency } from "@/lib/pricing/currency";
import { cn } from "@/lib/utils";
/** Switches display currency (USD/AED) via the preference cookie and refreshes server-rendered prices without a reload. */
export function CurrencySelector({ current, className }: { current: Currency; className?: string }) {
  const router = useRouter(); const [pending, start] = useTransition(); const [value, setValue] = useState(current);
  async function pick(c: Currency) {
    if (c === value) return; setValue(c);
    await fetch("/api/currency", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currency: c }) });
    start(() => router.refresh());
  }
  return (
    <div role="group" aria-label="Display currency" className={cn("inline-flex rounded-lg border border-line bg-white p-0.5 text-xs font-semibold", pending && "opacity-70", className)}>
      {(["USD", "AED"] as const).map((c) => (
        <button key={c} type="button" aria-pressed={value === c} onClick={() => pick(c)}
          className={cn("rounded-md px-2.5 py-1.5 transition", value === c ? "bg-navy text-white" : "text-slate hover:text-navy")}>
          {c === "USD" ? "USD ($)" : "AED (⃃)"}
        </button>))}
    </div>
  );
}
