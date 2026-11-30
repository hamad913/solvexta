-- Services and packages only. NO prices seeded: set them in /admin (or add package_prices rows)
-- so no invented number ever goes live. Packages without prices show "Get a quote".
insert into services (slug,name,short_description,sort_order) values
 ('cv-resume-writing','CV & Resume Making','ATS-friendly CVs, cover letters and LinkedIn optimization.',1),
 ('social-media-management','Social Media Management','Monthly content, scheduling and community management.',2),
 ('website-development','Website Development','Responsive business and e-commerce websites.',3),
 ('video-editing','Video Editing','Short-form videos ready for every platform.',4),
 ('digital-marketing','Digital Marketing','Campaign setup and monthly campaign management.',5),
 ('ui-ux-design','UI/UX Design','Wireframes, high-fidelity UI and prototypes in Figma.',6);

with s as (select id, slug from services)
insert into service_packages (service_id,slug,name,delivery_time,revision_limit,billing,is_recommended,sort_order)
select s.id, v.slug, v.name, v.delivery, v.rev, v.billing::billing_type, v.rec, v.ord from s join (values
 ('cv-resume-writing','professional-resume','Professional Resume','2-3 business days',1,'one_time',false,1),
 ('cv-resume-writing','resume-cover-letter','Resume + Cover Letter','2-3 business days',2,'one_time',true,2),
 ('cv-resume-writing','career-profile','Career Profile','2-3 business days',2,'one_time',false,3),
 ('social-media-management','starter','Starter',null,null,'monthly',false,1),
 ('social-media-management','growth','Growth',null,null,'monthly',true,2),
 ('social-media-management','premium','Premium',null,null,'monthly',false,3),
 ('website-development','starter-website','Starter Website',null,null,'one_time',false,1),
 ('website-development','business-website','Business Website',null,null,'one_time',true,2),
 ('website-development','ecommerce-website','E-Commerce Website',null,null,'one_time',false,3),
 ('video-editing','basic','Basic',null,null,'one_time',false,1),
 ('video-editing','growth','Growth',null,null,'one_time',true,2),
 ('video-editing','pro','Pro',null,null,'one_time',false,3),
 ('digital-marketing','campaign-setup','Campaign Setup',null,null,'one_time',false,1),
 ('digital-marketing','monthly-management','Monthly Campaign Management',null,null,'monthly',true,2),
 ('ui-ux-design','ui-starter','UI Starter',null,1,'one_time',false,1),
 ('ui-ux-design','ui-business','UI Business',null,2,'one_time',true,2),
 ('ui-ux-design','ui-complete','UI Complete',null,2,'one_time',false,3)
) as v(svc,slug,name,delivery,rev,billing,rec,ord) on s.slug = v.svc;
