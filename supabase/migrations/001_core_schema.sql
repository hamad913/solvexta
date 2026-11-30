-- SOLVEXTA core schema. Money = integer minor units (cents/fils).
create extension if not exists "pgcrypto";

create type app_role as enum ('customer','staff','admin');
create type billing_type as enum ('one_time','monthly');
create type request_status as enum ('new','under_review','quotation_sent','awaiting_payment','approved','in_progress','completed','cancelled');
create type payment_status as enum ('pending','paid','failed','refunded','partially_refunded','cancelled');
create type order_status as enum ('pending_payment','paid','in_progress','completed','cancelled','refunded');

create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- identity ----------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, phone text, country_code char(2),
  role app_role not null default 'customer',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create or replace function is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role in ('staff','admin')) $$;
create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin') $$;
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create table customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,   -- null = guest
  email text not null, full_name text, phone text, country_code char(2),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on customers (lower(email));

-- ---------- catalogue ----------
create table services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, name text not null, short_description text, overview text,
  icon text, image_path text, sort_order int not null default 0,
  is_active boolean not null default true, seo_title text, seo_description text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table service_packages (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references services(id) on delete cascade,
  slug text not null, name text not null, short_description text,
  delivery_time text, revision_limit int, billing billing_type not null default 'one_time',
  is_recommended boolean not null default false, is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (service_id, slug)
);
-- only one recommended package per service
create unique index one_recommended_per_service on service_packages(service_id) where is_recommended;
create table package_prices (
  package_id uuid not null references service_packages(id) on delete cascade,
  currency char(3) not null check (currency in ('USD','AED')),
  amount_minor bigint not null check (amount_minor >= 0),
  compare_at_minor bigint check (compare_at_minor is null or compare_at_minor >= amount_minor),
  primary key (package_id, currency)
);
create table package_features (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references service_packages(id) on delete cascade,
  label text not null, sort_order int not null default 0
);
create index on package_features(package_id);

-- ---------- requests & quotations ----------
create table project_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('SVX-' || upper(substr(gen_random_uuid()::text,1,8))),
  customer_id uuid not null references customers(id),
  service_id uuid references services(id),
  package_id uuid references service_packages(id),
  is_custom boolean not null default false,
  requirements jsonb not null default '{}',     -- service-specific structured form
  description text, expected_delivery date,
  status request_status not null default 'new',
  assigned_to uuid references profiles(id), internal_notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on project_requests (customer_id); create index on project_requests (status);
create table quotations (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references project_requests(id) on delete cascade,
  amount_minor bigint not null check (amount_minor > 0),
  currency char(3) not null check (currency in ('USD','AED')),
  details text, expires_at timestamptz,
  status text not null default 'sent' check (status in ('draft','sent','accepted','declined','expired')),
  sent_at timestamptz, created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

-- ---------- commerce ----------
create table coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique, percent_off numeric(5,2) check (percent_off between 0 and 100),
  amount_off_minor bigint, currency char(3), service_id uuid references services(id),
  first_order_only boolean not null default false, max_redemptions int,
  expires_at timestamptz, is_active boolean not null default true,
  check ((percent_off is not null) <> (amount_off_minor is not null))
);
create table orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('ORD-' || upper(substr(gen_random_uuid()::text,1,8))),
  customer_id uuid not null references customers(id),
  request_id uuid references project_requests(id),
  quotation_id uuid references quotations(id),
  currency char(3) not null check (currency in ('USD','AED')),
  subtotal_minor bigint not null, discount_minor bigint not null default 0,
  tax_minor bigint not null default 0, total_minor bigint not null,
  country_code char(2), status order_status not null default 'pending_payment',
  assigned_to uuid references profiles(id), internal_notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on orders (customer_id); create index on orders (status);
create table order_items (  -- price snapshot at purchase time
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  package_id uuid references service_packages(id),
  name text not null, unit_amount_minor bigint not null, quantity int not null default 1 check (quantity > 0)
);
create table coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references coupons(id), order_id uuid not null references orders(id),
  customer_id uuid not null references customers(id), created_at timestamptz not null default now(),
  unique (coupon_id, order_id)
);
create table payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id),
  provider text not null,                       -- tap | paytabs | moyasar | bank_transfer
  provider_ref text, amount_minor bigint not null, currency char(3) not null,
  status payment_status not null default 'pending', refunded_minor bigint not null default 0,
  receipt_url text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (provider, provider_ref)
);
create table payment_webhook_events (   -- idempotency + audit of raw events
  id uuid primary key default gen_random_uuid(),
  provider text not null, event_id text not null, payload jsonb not null,
  signature_valid boolean not null, processed_at timestamptz, error text,
  created_at timestamptz not null default now(), unique (provider, event_id)
);
create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id), package_id uuid not null references service_packages(id),
  currency char(3) not null, amount_minor bigint not null,
  status text not null default 'active' check (status in ('active','past_due','cancelled')),
  provider_ref text, current_period_end timestamptz, created_at timestamptz not null default now()
);
create table invoices (
  id uuid primary key default gen_random_uuid(),
  number text not null unique, order_id uuid references orders(id), subscription_id uuid references subscriptions(id),
  amount_minor bigint not null, currency char(3) not null,
  status text not null default 'open' check (status in ('open','paid','void')),
  due_at timestamptz, pdf_path text, created_at timestamptz not null default now()
);

-- ---------- delivery & support ----------
create table project_files (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references project_requests(id) on delete cascade,
  order_id uuid references orders(id) on delete cascade,
  uploaded_by uuid references profiles(id),
  kind text not null check (kind in ('customer_upload','deliverable')),
  storage_path text not null, file_name text not null, mime_type text, size_bytes bigint,
  created_at timestamptz not null default now()
);
create table project_updates (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  status order_status, note text, is_customer_visible boolean not null default true,
  created_by uuid references profiles(id), created_at timestamptz not null default now()
);
create table messages (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  order_id uuid references orders(id), sender_id uuid references profiles(id),
  from_staff boolean not null default false, body text not null, read_at timestamptz,
  created_at timestamptz not null default now()
);
create table notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid references profiles(id) on delete cascade, type text not null,
  title text not null, body text, read_at timestamptz, created_at timestamptz not null default now()
);

-- ---------- content ----------
create table testimonials (
  id uuid primary key default gen_random_uuid(), author_name text not null, author_title text,
  body text not null, service_id uuid references services(id),
  is_approved boolean not null default false, created_at timestamptz not null default now()
);
create table portfolio_projects (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null,
  service_id uuid references services(id), summary text, image_path text, project_url text,
  is_published boolean not null default false, sort_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table faqs (
  id uuid primary key default gen_random_uuid(), service_id uuid references services(id),
  question text not null, answer text not null, sort_order int not null default 0,
  is_published boolean not null default true
);
create table website_settings (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
create table audit_logs (
  id bigint generated always as identity primary key, actor_id uuid references profiles(id),
  action text not null, entity text not null, entity_id text, diff jsonb, ip inet,
  created_at timestamptz not null default now()
);

-- updated_at triggers
do $$ declare t text; begin
  foreach t in array array['profiles','customers','services','service_packages','project_requests','orders','payments','portfolio_projects'] loop
    execute format('create trigger trg_%s_updated before update on %I for each row execute function set_updated_at()', t, t);
  end loop; end $$;

-- ---------- Row Level Security ----------
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname='public' loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy staff_all on %I for all using (is_staff()) with check (is_staff())', t);
  end loop; end $$;

-- public catalogue (read-only)
create policy pub_services  on services           for select using (is_active);
create policy pub_packages  on service_packages   for select using (is_active);
create policy pub_prices    on package_prices     for select using (exists (select 1 from service_packages p where p.id = package_id and p.is_active));
create policy pub_features  on package_features   for select using (exists (select 1 from service_packages p where p.id = package_id and p.is_active));
create policy pub_faqs      on faqs               for select using (is_published);
create policy pub_portfolio on portfolio_projects for select using (is_published);
create policy pub_testimon  on testimonials       for select using (is_approved);
create policy pub_settings  on website_settings   for select using (key like 'public.%');

-- customers see only their own data (all writes go through server routes w/ service role)
create policy own_profile   on profiles         for select using (id = auth.uid());
create policy own_customer  on customers        for select using (user_id = auth.uid());
create policy own_requests  on project_requests for select using (customer_id in (select id from customers where user_id = auth.uid()));
create policy own_quotes    on quotations       for select using (request_id in (select id from project_requests where customer_id in (select id from customers where user_id = auth.uid())));
create policy own_orders    on orders           for select using (customer_id in (select id from customers where user_id = auth.uid()));
create policy own_items     on order_items      for select using (order_id in (select id from orders where customer_id in (select id from customers where user_id = auth.uid())));
create policy own_payments  on payments         for select using (order_id in (select id from orders where customer_id in (select id from customers where user_id = auth.uid())));
create policy own_updates   on project_updates  for select using (is_customer_visible and order_id in (select id from orders where customer_id in (select id from customers where user_id = auth.uid())));
create policy own_files     on project_files    for select using (order_id in (select id from orders where customer_id in (select id from customers where user_id = auth.uid())) or request_id in (select id from project_requests where customer_id in (select id from customers where user_id = auth.uid())));
create policy own_messages  on messages         for select using (customer_id in (select id from customers where user_id = auth.uid()));
create policy own_notifs    on notifications    for select using (recipient_id = auth.uid());
create policy own_subs      on subscriptions    for select using (customer_id in (select id from customers where user_id = auth.uid()));
create policy own_invoices  on invoices         for select using (order_id in (select id from orders where customer_id in (select id from customers where user_id = auth.uid())));
-- payment_webhook_events, coupons, coupon_redemptions, audit_logs: staff-only (server uses service role)
