create table if not exists public.article_submissions (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  author_email text not null,
  title text not null,
  slug text not null unique,
  summary text not null,
  body text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id),
  published_at timestamptz,
  constraint article_submission_title_length check (char_length(title) between 10 and 140),
  constraint article_submission_summary_length check (char_length(summary) between 50 and 320),
  constraint article_submission_body_length check (char_length(body) between 300 and 12000)
);

create index if not exists article_submissions_status_created_at_idx
  on public.article_submissions (status, created_at desc);

create index if not exists article_submissions_published_at_idx
  on public.article_submissions (published_at desc)
  where status = 'approved';

alter table public.article_submissions enable row level security;

grant usage on schema public to service_role;
grant all privileges on table public.article_submissions to service_role;
