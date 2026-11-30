import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { resolveCurrency } from "@/lib/pricing/server";
const heading = Poppins({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Solvexta | Your Vision. Our Digital Expertise.", template: "%s | Solvexta" },
  description: "Solvexta is an international digital services agency: websites, social media, video editing, digital marketing, UI/UX design and CV writing.",
  openGraph: { siteName: "Solvexta", type: "website" },
};
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const currency = await resolveCurrency();
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
        <Header currency={currency} />
        <main id="main">{children}</main>
        <Footer currency={currency} />
        <WhatsAppButton />
      </body>
    </html>
  );
}
