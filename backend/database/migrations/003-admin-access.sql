create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

grant all privileges on table public.admin_users to service_role;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

grant execute on function public.is_admin() to authenticated;

drop policy if exists "Admins can read own membership" on public.admin_users;
create policy "Admins can read own membership"
on public.admin_users for select
to authenticated
using (user_id = auth.uid() and public.is_admin());

alter table public.project_enquiries enable row level security;
alter table public.contact_messages enable row level security;
alter table public.portfolio_entries enable row level security;
alter table public.article_submissions enable row level security;

drop policy if exists "Admins can read project enquiries" on public.project_enquiries;
create policy "Admins can read project enquiries"
on public.project_enquiries for select
to authenticated
using (public.is_admin());

drop policy if exists "Admins can read contact messages" on public.contact_messages;
create policy "Admins can read contact messages"
on public.contact_messages for select
to authenticated
using (public.is_admin());

drop policy if exists "Admins can read portfolio entries" on public.portfolio_entries;
create policy "Admins can read portfolio entries"
on public.portfolio_entries for select
to authenticated
using (public.is_admin());

drop policy if exists "Admins can read article submissions" on public.article_submissions;
create policy "Admins can read article submissions"
on public.article_submissions for select
to authenticated
using (public.is_admin());
