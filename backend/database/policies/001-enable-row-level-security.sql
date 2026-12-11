alter table public.project_enquiries enable row level security;
alter table public.contact_messages enable row level security;
alter table public.portfolio_entries enable row level security;

create policy "Public can insert project enquiries"
on public.project_enquiries for insert
to anon
with check (true);

create policy "Public can insert contact messages"
on public.contact_messages for insert
to anon
with check (true);

create policy "No public select or updates"
on public.project_enquiries for select
to anon
using (false);
