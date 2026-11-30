import type { Metadata } from "next";
import { Btn } from "@/components/ui/Btn";
import { BRAND, SERVICES } from "@/lib/site";
export const metadata: Metadata = { title: "About Solvexta" };
export default function About() {
  return (<div className="wrap max-w-4xl py-14"><p className="eyebrow">About</p><h1 className="mt-4 text-4xl font-extrabold leading-[1.08] md:text-5xl">A creative partner for the digital work that matters.</h1>
    <div className="mt-8 space-y-5 text-lg leading-relaxed text-slate"><p>Solvexta is an international digital services agency for individuals, startups, entrepreneurs and growing businesses. We bring together {SERVICES.length} disciplines (CV writing, social media, websites, video, marketing and UI/UX) so you can work with one team instead of coordinating several.</p>
      <p>We keep packages transparent, communication clear, and scope honest. We will tell you what is included, what is not, and what to expect next.</p></div>
    <div className="card mt-10 p-6"><p className="eyebrow">Business owner</p><p className="mt-1 text-xl font-bold text-navy">{BRAND.owner}</p></div>
    <Btn href="/contact" className="mt-8">Talk to our team</Btn></div>);
}
