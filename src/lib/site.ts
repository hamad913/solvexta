import { FileText, Share2, Globe, Clapperboard, Megaphone, PenTool, type LucideIcon } from "lucide-react";

export const BRAND = { name: "Solvexta", tagline: "Solutions that extend possibilities.", owner: "Muhammad Hamad Qamar",
  ksa: "+966561193786", pakistan: "+923019788120", whatsapp: "966561193786" };
/** Show "since YEAR" copy only after the date is verifiable against real client work (per brief). */
export const SINCE_YEAR: number | null = null;

export type FieldDef = { key: string; label: string; placeholder?: string };
export type ServiceSlug = "cv-resume-writing" | "social-media-management" | "website-development" | "video-editing" | "digital-marketing" | "ui-ux-design";
export type ServiceMeta = { slug: ServiceSlug; number: string; name: string; tab: string; icon: LucideIcon; short: string; headline: string;
  overview: string; benefits: string[]; highlights: string[]; addons: string[]; notes: string[]; fields: FieldDef[] };

const ALL_SERVICES: ServiceMeta[] = [
  { slug: "cv-resume-writing", number: "01", name: "CV & Resume Writing", tab: "CV & Career", icon: FileText,
    short: "ATS-friendly resumes, tailored cover letters and LinkedIn optimization.",
    headline: "Your next opportunity starts with a stronger first impression.",
    overview: "A clear, well-structured CV that recruiters and applicant tracking systems can read, built around the role and market you are targeting.",
    benefits: ["ATS-friendly formatting", "Content organised around your target role", "Cover letters written for the job", "PDF delivery in 2–3 business days"],
    highlights: ["ATS-friendly formatting and clear structure", "Tailored cover letters", "LinkedIn profile optimization", "Upload your CV or fill a short form"],
    addons: [], notes: [],
    fields: [{ key: "targetJobTitle", label: "Target job title" }, { key: "targetCountry", label: "Target country" }, { key: "industry", label: "Industry" }, { key: "experienceLevel", label: "Experience level", placeholder: "e.g. Graduate, mid-level, senior" }] },
  { slug: "social-media-management", number: "02", name: "Social Media Management", tab: "Social Media", icon: Share2,
    short: "Monthly content, scheduling and community management for your brand.",
    headline: "Make your brand impossible to ignore.",
    overview: "A steady, on-brand presence: planned content, captions, scheduling and routine engagement, with a monthly report so you can see what is working.",
    benefits: ["Content calendar and scheduling", "Captions and hashtag research", "Short-form reels in Growth and Premium", "Monthly performance reporting"],
    highlights: ["Content calendar, captions and hashtag research", "Reels in Growth and Premium", "Comment and message replies in agreed business hours", "Monthly performance report"],
    addons: ["Extra posts", "Additional reels", "Facebook Ads management", "Instagram Ads management", "LinkedIn management", "Community management"],
    notes: ["Advertising spend is not included in package prices.", "Customer-query management means replying to routine comments and messages within agreed business hours. It is not 24/7 support."],
    fields: [{ key: "platforms", label: "Platforms", placeholder: "Instagram, Facebook, LinkedIn…" }, { key: "brandLinks", label: "Brand or website link" }] },
  { slug: "website-development", number: "03", name: "Website Development", tab: "Web Engineering", icon: Globe,
    short: "Responsive business and e-commerce websites built to convert.",
    headline: "Your website should work as hard as your business.",
    overview: "From a three-page starter site to a full online store: responsive, SEO-friendly and set up with the analytics and contact channels you need.",
    benefits: ["Responsive on every device", "SEO-friendly structure", "Contact forms, WhatsApp and analytics", "Custom quotes for larger builds"],
    highlights: ["Starter, Business and E-commerce builds", "Responsive design and basic SEO", "Contact forms, WhatsApp and analytics", "Custom quotation for larger sites"],
    addons: [], notes: ["Domain registration, hosting, premium plugins, third-party subscriptions and payment gateway transaction fees are excluded unless explicitly agreed."],
    fields: [{ key: "pagesNeeded", label: "Pages you need", placeholder: "Home, About, Services…" }, { key: "references", label: "Websites you like" }] },
  { slug: "video-editing", number: "04", name: "Video Editing", tab: "Video & Motion", icon: Clapperboard,
    short: "Short-form videos edited and formatted for every platform.",
    headline: "Turn raw footage into content worth watching.",
    overview: "Reels, shorts and promos edited with captions, licensed music and platform-ready exports. Send your raw footage or a Google Drive link.",
    benefits: ["Captions and subtitles", "Licensed background music", "Platform-specific formats", "Motion graphics and branding in higher tiers"],
    highlights: ["Basic, Growth and Pro editing packages", "Captions, subtitles and licensed music", "Platform-specific export formats", "Upload footage or share a Drive link"],
    addons: [], notes: [], fields: [{ key: "footageLink", label: "Footage link (Google Drive)" }, { key: "platforms", label: "Platforms", placeholder: "Reels, TikTok, Shorts…" }] },
  { slug: "digital-marketing", number: "05", name: "Digital Marketing", tab: "Marketing", icon: Megaphone,
    short: "Campaign setup and monthly management with clear reporting.",
    headline: "Better strategy. Smarter campaigns. Meaningful growth.",
    overview: "Objective setting, audience research and campaign configuration, with optional monthly management, optimisation and reporting.",
    benefits: ["Clear objectives and audiences", "Campaign setup and tracking", "Monthly optimisation and reporting", "Strategy recommendations"],
    highlights: ["Campaign setup or monthly management", "Audience research and strategy", "Tracking setup where applicable", "Monthly reporting"],
    addons: ["Google Ads", "Meta Ads", "LinkedIn Ads", "Email marketing", "Lead generation", "Marketing automation"],
    notes: ["Campaign Setup is a one-time service; ongoing management is not included in that package.", "Advertising spend is not included; customers pay advertising platforms directly.", "We never guarantee a specific number of leads, sales or return on advertising spend."],
    fields: [{ key: "objective", label: "Campaign objective" }, { key: "monthlyBudget", label: "Monthly ad budget (optional)" }] },
  { slug: "ui-ux-design", number: "06", name: "UI/UX Design", tab: "UI/UX Systems", icon: PenTool,
    short: "Wireframes, high-fidelity UI and prototypes delivered in Figma.",
    headline: "Interfaces that feel effortless. Experiences that make sense.",
    overview: "From wireframes to high-fidelity screens, responsive layouts and interactive prototypes, with design-system basics so your product stays consistent.",
    benefits: ["Figma delivery", "Responsive desktop and mobile designs", "User journey mapping in the Complete package", "Design system foundations"],
    highlights: ["3, 8 or 15-screen packages", "Wireframes and high-fidelity UI", "Interactive prototype in UI Complete", "Figma delivery"],
    addons: [], notes: ["Additional screens and complex design requirements must be quoted separately."], fields: [{ key: "productType", label: "What are we designing?", placeholder: "Mobile app, dashboard, website…" }, { key: "screens", label: "Approximate number of screens" }] },
];

const SERVICE_PRIORITY: ServiceSlug[] = [
  "digital-marketing",
  "website-development",
  "social-media-management",
  "video-editing",
  "ui-ux-design",
  "cv-resume-writing",
];

export const SERVICES: ServiceMeta[] = SERVICE_PRIORITY.map((slug, index) => {
  const service = ALL_SERVICES.find((item) => item.slug === slug);
  if (!service) throw new Error(`Missing service configuration: ${slug}`);
  return { ...service, number: String(index + 1).padStart(2, "0") };
});
export const SERVICE_IMAGE_URLS: Record<ServiceSlug, string> = {
  "cv-resume-writing": "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80",
  "social-media-management": "https://images.unsplash.com/photo-1611162616475-46b635cb6868?auto=format&fit=crop&w=1200&q=80",
  "website-development": "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=1200&q=80",
  "video-editing": "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80",
  "digital-marketing": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
  "ui-ux-design": "https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=1200&q=80",
};
export const serviceMeta = (slug: string) => SERVICES.find((s) => s.slug === slug);

export const NAV = [
  { href: "/", label: "Home" }, { href: "/services", label: "Services", mega: true }, { href: "/pricing", label: "Pricing" },
  { href: "/portfolio", label: "Our Work" }, { href: "/about", label: "About" }, { href: "/contact", label: "Contact" },
];
export const PROCESS = [
  { n: "01", t: "Discover", d: "Understand your requirements and business goals." },
  { n: "02", t: "Plan", d: "Recommend the right package and define the project scope." },
  { n: "03", t: "Create", d: "Design, develop, review and refine." },
  { n: "04", t: "Deliver", d: "Launch or hand over your completed project." },
];
export const DEFAULT_FAQS = [
  { question: "What services does Solvexta offer?", answer: "CV and resume writing, social media management, website development, video editing, digital marketing campaigns and UI/UX design." },
  { question: "How do I choose a package?", answer: "Each service page lists what every package includes. If you are unsure, send us a short brief and we will recommend one." },
  { question: "Can I request a custom service?", answer: "Yes. Choose “Custom project” in the quote form and describe what you need. We will reply with a personalised quotation." },
  { question: "How long do projects take?", answer: "Delivery time depends on the service and package and is shown on each package. Custom projects are scoped in the quotation." },
  { question: "What payment methods do you accept?", answer: "Secure card payments through a hosted checkout, once enabled, and bank transfer. We never see or store your card details." },
  { question: "Do you work with international customers?", answer: "Yes. Prices are shown in USD or AED, and you can switch currency at any time." },
  { question: "Can I request revisions?", answer: "Yes. Each package states how many revisions are included, and you can request them from your dashboard." },
  { question: "How does monthly social media management work?", answer: "It is a recurring monthly service with a planned content calendar, scheduling and a monthly report. Ad spend is separate." },
];
