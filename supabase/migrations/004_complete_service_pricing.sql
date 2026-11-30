insert into services (slug, name, short_description, sort_order, is_active) values
  ('cv-resume-writing', 'CV & Resume Writing', 'Professional, ATS-friendly CVs, cover letters and LinkedIn profiles.', 1, true),
  ('social-media-management', 'Social Media Management', 'Monthly content planning, publishing and community management.', 2, true),
  ('website-development', 'Website Development', 'Responsive business and e-commerce websites.', 3, true),
  ('video-editing', 'Video Editing', 'Platform-ready short-form video editing and motion graphics.', 4, true),
  ('digital-marketing', 'Digital Marketing', 'Campaign setup and ongoing paid campaign management.', 5, true),
  ('ui-ux-design', 'UI/UX Design', 'Wireframes, responsive product interfaces and Figma prototypes.', 6, true)
on conflict (slug) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  sort_order = excluded.sort_order,
  is_active = true;

update services
set is_active = false
where slug not in (
  'cv-resume-writing', 'social-media-management', 'website-development',
  'video-editing', 'digital-marketing', 'ui-ux-design'
);

create temporary table pricing_seed (
  service_slug text not null,
  package_slug text not null,
  name text not null,
  description text not null,
  delivery_time text,
  revision_limit int,
  billing text not null,
  recommended boolean not null,
  sort_order int not null,
  usd_minor bigint not null,
  aed_minor bigint not null,
  features text[] not null,
  primary key (service_slug, package_slug)
);

insert into pricing_seed values
('cv-resume-writing','professional-resume','Professional Resume','A polished, ATS-friendly resume tailored to your target role.','2–3 business days',1,'one_time',false,1,5900,19900,ARRAY[
  'Professional CV writing and formatting',
  'ATS-friendly resume structure',
  'Improvement of existing resume content',
  'Professional summary and skills section',
  'Work experience optimization',
  'PDF delivery',
  'Editable Word document',
  '1 revision',
  'Delivery within 2–3 business days'
]),
('cv-resume-writing','resume-cover-letter','Resume + Cover Letter','A complete application-ready resume and tailored cover letter.','3–4 business days',2,'one_time',true,2,9900,34900,ARRAY[
  'Professional CV writing and formatting',
  'ATS-friendly resume structure',
  'Improvement of existing resume content',
  'Professional summary and skills section',
  'Work experience optimization',
  'PDF delivery',
  'Editable Word document',
  'Customized professional cover letter',
  'Job-application-focused content',
  'Improved professional achievements',
  'Tailored skills and experience presentation',
  '2 revisions',
  'Delivery within 3–4 business days'
]),
('cv-resume-writing','career-profile','Career Profile','A complete job-search profile across your resume, cover letter and LinkedIn.','4–5 business days',2,'one_time',false,3,14900,49900,ARRAY[
  'Professional CV writing and formatting',
  'ATS-friendly resume structure',
  'Improvement of existing resume content',
  'Professional summary and skills section',
  'Work experience optimization',
  'PDF delivery',
  'Editable Word document',
  'Customized professional cover letter',
  'Job-application-focused content',
  'Improved professional achievements',
  'Tailored skills and experience presentation',
  'LinkedIn profile optimization',
  'Professional LinkedIn headline',
  'LinkedIn About section',
  'Experience and skills optimization',
  'Professional career positioning',
  'LinkedIn keyword optimization',
  '2 revisions',
  'Delivery within 4–5 business days'
]),
('social-media-management','starter','Starter','A consistent, professionally managed presence on one social platform.',null,1,'monthly',false,1,24900,89900,ARRAY[
  'Management of 1 social media platform',
  '8 social media posts monthly',
  '4 stories monthly',
  'Content calendar',
  'Captions and hashtags',
  'Basic graphic design',
  'Post scheduling',
  'Basic monthly performance report',
  '1 revision per content item'
]),
('social-media-management','growth','Growth','Build reach across two platforms with a strategic monthly content mix.',null,2,'monthly',true,2,44900,169900,ARRAY[
  'Management of 2 social media platforms',
  '12 social media posts monthly',
  '4 reels monthly',
  '8 stories monthly',
  'Monthly content strategy',
  'Professional captions and hashtags',
  'Branded graphic design',
  'Content calendar',
  'Post scheduling',
  'Basic community management',
  'Detailed monthly analytics report',
  '2 revisions per content item'
]),
('social-media-management','premium','Premium','A high-volume, insight-led social presence across three platforms.',null,2,'monthly',false,3,79900,299900,ARRAY[
  'Management of 3 social media platforms',
  '20 social media posts monthly',
  '8 reels monthly',
  '12 stories monthly',
  'Advanced content strategy',
  'Premium branded creatives',
  'Captions and hashtag research',
  'Monthly content calendar',
  'Post scheduling',
  'Priority community management',
  'Audience engagement monitoring',
  'Advanced monthly analytics',
  'Monthly strategy review',
  '2 revisions per content item'
]),
('website-development','starter-website','Starter Website','Launch a polished, responsive small-business website.','5–7 business days',2,'one_time',false,1,49900,149900,ARRAY[
  '1–3 website pages',
  'Modern responsive design',
  'Mobile and desktop compatibility',
  'Professional homepage',
  'About and contact sections',
  'Contact form',
  'WhatsApp integration',
  'Basic on-page SEO',
  'Basic performance optimization',
  '2 revision rounds',
  'Delivery within 5–7 business days'
]),
('website-development','business-website','Business Website','A custom multi-page website with analytics and a content-ready foundation.','10–15 business days',3,'one_time',true,2,99900,349900,ARRAY[
  'Up to 7 website pages',
  'Custom UI design',
  'Responsive layouts',
  'Professional homepage',
  'About, services and contact pages',
  'Contact forms',
  'WhatsApp integration',
  'Standard on-page SEO',
  'Google Analytics integration',
  'CMS integration where applicable',
  'Performance optimization',
  '3 revision rounds',
  'Delivery within 10–15 business days'
]),
('website-development','ecommerce-website','E-Commerce Website','A mobile-ready online store with product, checkout and order management.','15–25 business days',4,'one_time',false,3,199900,699900,ARRAY[
  'Up to 12 pages',
  'Custom e-commerce design',
  'Responsive mobile and desktop experience',
  'Product catalog up to 30 products',
  'Shopping cart functionality',
  'Checkout system',
  'Payment gateway integration',
  'Order management',
  'Basic inventory management',
  'Customer account functionality',
  'SEO setup',
  'Analytics integration',
  'Performance optimization',
  '4 revision rounds',
  'Delivery within 15–25 business days'
]),
('video-editing','basic','Basic','Clean, captioned short-form edits for your monthly content schedule.',null,1,'monthly',false,1,14900,49900,ARRAY[
  '4 short-form videos monthly',
  'Instagram Reels, TikTok or YouTube Shorts',
  'Up to 10 minutes of raw footage per video',
  'Final video length up to 60 seconds',
  'Basic cuts and transitions',
  'Captions and subtitles',
  'Basic sound enhancement',
  'Background music from appropriately licensed sources',
  'Basic color correction',
  '1 revision per video',
  'Final delivery in MP4 format'
]),
('video-editing','growth','Growth','More expressive edits with branded motion elements and refined sound.',null,2,'monthly',true,2,29900,99900,ARRAY[
  '8 short-form videos monthly',
  'Instagram Reels, TikTok or YouTube Shorts',
  'Up to 20 minutes of raw footage per video',
  'Final video length up to 90 seconds',
  'Advanced transitions',
  'Professional captions and subtitles',
  'Motion graphics',
  'Sound design',
  'Color correction and grading',
  'Branded intro/outro elements',
  'Platform-optimized formatting',
  '2 revisions per video',
  'Final delivery in MP4 format'
]),
('video-editing','pro','Pro','A premium monthly video package with advanced editing and priority delivery.',null,2,'monthly',false,3,54900,189900,ARRAY[
  '15 short-form videos monthly',
  'Instagram Reels, TikTok or YouTube Shorts',
  'Up to 30 minutes of raw footage per video',
  'Final video length up to 3 minutes',
  'Advanced editing',
  'Professional motion graphics',
  'Animated text and titles',
  'Advanced sound design',
  'Professional color grading',
  'Brand elements and visual consistency',
  'Engaging hooks and pacing',
  'Platform-specific optimization',
  '2 revisions per video',
  'Priority delivery'
]),
('digital-marketing','campaign-setup','Campaign Setup','A one-time, launch-ready setup for one advertising platform.',null,null,'one_time',false,1,14900,49900,ARRAY[
  'Initial marketing consultation',
  'Campaign objective selection',
  'Basic audience research',
  'One advertising platform',
  'Meta Ads or Google Ads setup',
  'Campaign configuration',
  'Basic ad copy',
  '2 advertising creatives',
  'Basic tracking configuration',
  'Campaign launch assistance'
]),
('digital-marketing','monthly-management','Growth Management','Ongoing strategy and optimization for one paid advertising platform.',null,null,'monthly',true,2,39900,149900,ARRAY[
  'Management of 1 advertising platform',
  'Campaign strategy',
  'Audience research',
  'Up to 4 advertising creatives monthly',
  'Ad copywriting',
  'Campaign monitoring',
  'Weekly campaign optimization',
  'Conversion tracking setup',
  'Monthly performance report',
  'Recommendations for improvement'
]),
('digital-marketing','premium-management','Premium Management','Advanced management and testing across two advertising platforms.',null,null,'monthly',false,3,79900,299900,ARRAY[
  'Management of 2 advertising platforms',
  'Advanced campaign strategy',
  'Advanced audience research',
  'Up to 8 advertising creatives monthly',
  'Professional ad copywriting',
  'Campaign monitoring',
  'Optimization 2–3 times per week',
  'Conversion tracking',
  'Retargeting campaign setup',
  'A/B testing',
  'Advanced performance analytics',
  'Bi-weekly performance reporting',
  'Strategy recommendations'
]),
('ui-ux-design','ui-starter','UI Starter','A focused foundation for a small product or website experience.',null,1,'one_time',false,1,29900,99900,ARRAY[
  'Design of 3 screens',
  'Basic wireframes',
  'High-fidelity UI design',
  'Responsive layout considerations',
  'Basic typography and color system',
  'Basic reusable components',
  'Figma source file',
  '1 revision round'
]),
('ui-ux-design','ui-business','UI Business','A cohesive, prototype-ready interface for a growing product or business.',null,2,'one_time',true,2,69900,249900,ARRAY[
  'Design of 8 screens',
  'Wireframes',
  'High-fidelity UI design',
  'Desktop and mobile layout considerations',
  'Consistent design system',
  'Reusable components',
  'Basic interactive prototype',
  'Figma source file',
  '2 revision rounds'
]),
('ui-ux-design','ui-complete','UI Complete','A complete product design handoff, from user flows through a reusable design system.',null,3,'one_time',false,3,139900,499900,ARRAY[
  'Design of 15 screens',
  'Complete wireframing',
  'Advanced high-fidelity UI design',
  'Responsive layouts',
  'Advanced interactive prototype',
  'User journey mapping',
  'User flow planning',
  'Complete design system',
  'Reusable component library',
  'Developer handoff documentation',
  'Figma source file',
  '3 revision rounds',
  'Additional screens and complex design requirements must be quoted separately'
]);

update service_packages p
set is_recommended = false
from services s
where p.service_id = s.id
  and s.slug in (
    'cv-resume-writing', 'social-media-management', 'website-development',
    'video-editing', 'digital-marketing', 'ui-ux-design'
  );

insert into service_packages (
  service_id, slug, name, short_description, delivery_time, revision_limit, billing,
  is_recommended, sort_order, is_active
)
select s.id, seed.package_slug, seed.name, seed.description, seed.delivery_time,
  seed.revision_limit, seed.billing::billing_type, seed.recommended, seed.sort_order, true
from pricing_seed seed
join services s on s.slug = seed.service_slug
on conflict (service_id, slug) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  delivery_time = excluded.delivery_time,
  revision_limit = excluded.revision_limit,
  billing = excluded.billing,
  is_recommended = excluded.is_recommended,
  sort_order = excluded.sort_order,
  is_active = true;

update service_packages p
set is_active = false
from services s
where p.service_id = s.id
  and s.slug in (
    'cv-resume-writing', 'social-media-management', 'website-development',
    'video-editing', 'digital-marketing', 'ui-ux-design'
  )
  and not exists (
    select 1 from pricing_seed seed
    where seed.service_slug = s.slug and seed.package_slug = p.slug
  );

insert into package_prices (package_id, currency, amount_minor)
select p.id, prices.currency, prices.amount_minor
from pricing_seed seed
join services s on s.slug = seed.service_slug
join service_packages p on p.service_id = s.id and p.slug = seed.package_slug
cross join lateral (values
  ('USD', seed.usd_minor),
  ('AED', seed.aed_minor)
) as prices(currency, amount_minor)
on conflict (package_id, currency) do update set amount_minor = excluded.amount_minor;

delete from package_features f
using service_packages p, services s
where f.package_id = p.id
  and p.service_id = s.id
  and s.slug in (
    'cv-resume-writing', 'social-media-management', 'website-development',
    'video-editing', 'digital-marketing', 'ui-ux-design'
  );

insert into package_features (package_id, label, sort_order)
select p.id, feature.label, feature.ordinality::int
from pricing_seed seed
join services s on s.slug = seed.service_slug
join service_packages p on p.service_id = s.id and p.slug = seed.package_slug
cross join lateral unnest(seed.features) with ordinality as feature(label, ordinality);

drop table pricing_seed;
