import "server-only";
import { supabaseServer } from "@/lib/supabase/server";
import { DEFAULT_FAQS } from "@/lib/site";
export type PortfolioItem = { id: string; slug: string; title: string; summary: string | null; image_path: string | null; project_url: string | null; services: { slug: string; name: string } | null };
export async function getPortfolio(limit = 24): Promise<PortfolioItem[]> {
  const { data } = await (await supabaseServer()).from("portfolio_projects").select("id,slug,title,summary,image_path,project_url,services(slug,name)").eq("is_published", true).order("sort_order").limit(limit);
  return (data ?? []) as unknown as PortfolioItem[];
}
export async function getTestimonials() {
  const { data } = await (await supabaseServer()).from("testimonials").select("id,author_name,author_title,body").eq("is_approved", true).order("created_at", { ascending: false }).limit(3);
  return data ?? [];
}
export async function getFaqs() {
  const { data } = await (await supabaseServer()).from("faqs").select("question,answer").eq("is_published", true).is("service_id", null).order("sort_order");
  return data?.length ? data : DEFAULT_FAQS;
}
