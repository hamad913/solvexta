"use client";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { BRAND, serviceMeta } from "@/lib/site";
/** Floating contact button. The pre-filled text carries only the page/service, never customer data. */
export function WhatsAppButton() {
  const path = usePathname(); const svc = serviceMeta(path.split("/")[2] ?? "");
  const text = svc ? `Hi Solvexta, I'd like to discuss ${svc.name}.` : "Hi Solvexta, I have a question about your services.";
  return (
    <a href={`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full bg-white py-2 pl-4 pr-2 shadow-lift ring-1 ring-line transition hover:ring-cobalt">
      <span className="hidden text-[13px] font-medium text-navy sm:block">Have a question? Let&apos;s discuss your project.</span>
      <span className="grid h-11 w-11 place-items-center rounded-full bg-[#1FA855] text-white"><MessageCircle className="h-5 w-5" aria-hidden /></span>
      <span className="sr-only">Chat on WhatsApp</span>
    </a>
  );
}
