create extension if not exists "pgcrypto";

create table if not exists public.project_enquiries (
  id uuid primary key default gen_random_uuid(),
  selected_service_ids text[] not null,
  full_name text not null,
  business_name text not null,
  work_email text not null,
  phone_country_code text not null,
  phone_number text not null,
  country text not null,
  service_details jsonb,
  project_description text not null,
  timeline text not null,
  budget_range text,
  additional_notes text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone_number text,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_entries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null,
  description text,
  service_ids text[],
  is_concept boolean not null default true,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

grant usage on schema public to service_role;
grant all privileges on table public.project_enquiries to service_role;
grant all privileges on table public.contact_messages to service_role;
grant all privileges on table public.portfolio_entries to service_role;
