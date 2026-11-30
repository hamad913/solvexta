import type { Metadata } from "next";
import { FaqList } from "@/components/site/FaqList";
import { getFaqs } from "@/lib/content";
export const metadata: Metadata = { title: "FAQ" };
export default async function FaqPage() {
  return <div className="wrap max-w-4xl py-14"><p className="eyebrow">FAQ</p><h1 className="mt-4 text-4xl font-extrabold md:text-5xl">Questions before we get started?</h1><div className="mt-10"><FaqList items={await getFaqs()} /></div></div>;
}
