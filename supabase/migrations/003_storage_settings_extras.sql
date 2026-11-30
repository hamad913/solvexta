alter table orders add column if not exists coupon_id uuid references coupons(id);
alter table project_updates add column if not exists is_revision_request boolean not null default false;
create unique index if not exists customers_email_guest_uniq on customers (email) where user_id is null;

-- Private buckets. No storage policies on purpose: only the server (service role) touches objects,
-- and customers receive short-lived signed URLs after an ownership check.
insert into storage.buckets (id, name, public, file_size_limit) values
  ('uploads', 'uploads', false, 26214400),
  ('deliverables', 'deliverables', false, 524288000)
on conflict (id) do nothing;

insert into website_settings (key, value) values
  ('public.contact', jsonb_build_object('email','', 'whatsapp','+966561193786', 'ksa','+966561193786', 'pakistan','+923019788120', 'owner','Muhammad Hamad Qamar')),
  ('private.tax_rate_percent', '0'::jsonb),
  ('private.bank_transfer', jsonb_build_object('enabled', false, 'instructions', ''))
on conflict (key) do nothing;
-- Promote your first admin (run once after signing up):
--   update profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');
