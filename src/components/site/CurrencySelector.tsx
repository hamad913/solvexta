"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import type { Currency } from "@/lib/pricing/currency";
import { cn } from "@/lib/utils";
/** Saves the preference and refreshes server-rendered prices without a full navigation. */
export function CurrencySelector({ current, className }: { current: Currency; className?: string }) {
  const router = useRouter(); const [pending, start] = useTransition(); const [value, setValue] = useState(current); const [saving, setSaving] = useState(false); const [error, setError] = useState("");
  useEffect(() => setValue(current), [current]);
  async function pick(c: Currency) {
    if (c === value || pending || saving) return;
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/currency", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currency: c }) });
      if (!response.ok) throw new Error("Could not save your currency preference.");
      setValue(c);
      start(() => router.refresh());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save your currency preference.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div>
      <div role="group" aria-label="Display currency" aria-busy={saving || pending} className={cn("inline-flex rounded-lg border border-line bg-white p-0.5 text-xs font-semibold", (saving || pending) && "opacity-70", className)}>
      {(["AED", "USD"] as const).map((c) => (
        <button key={c} type="button" aria-pressed={value === c} onClick={() => pick(c)} disabled={saving || pending}
          className={cn("rounded-md px-2.5 py-1.5 transition", value === c ? "bg-navy text-white" : "text-slate hover:text-navy")}>
          {c === "USD" ? "USD ($)" : "AED"}
        </button>))}
      </div>
      {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
