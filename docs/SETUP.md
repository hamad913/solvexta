# Setup

## Install

Install dependencies in `frontend` and `backend`, plus root concurrency tooling.

## Environment

Copy `.env.example` to `.env` and configure values for the backend process. Frontend variables must use the `VITE_` prefix and may be exposed by design. Never add the Supabase service-role key or Resend key to frontend variables.

## Supabase

Create a project and run these scripts in the Supabase SQL Editor, in order:

1. [001-create-core-tables.sql](../backend/database/migrations/001-create-core-tables.sql) creates project enquiries, contact messages, and portfolio entries.
2. [001-enable-row-level-security.sql](../backend/database/policies/001-enable-row-level-security.sql) restricts public access.
3. [002-create-article-submissions.sql](../backend/database/migrations/002-create-article-submissions.sql) creates the article-submission table.
4. [003-admin-access.sql](../backend/database/migrations/003-admin-access.sql) creates `admin_users`, `public.is_admin()`, and admin read policies.

For an existing project where migrations were already created before service-role grants were added, rerun migrations `001-create-core-tables.sql`, `002-create-article-submissions.sql`, and `003-admin-access.sql` in the Supabase SQL Editor. This restores the backend service role's table privileges.

If the backend logs PostgreSQL error `42501` while saving an enquiry, the configured key lacks the required database privileges or is not a service-role key. Confirm `SUPABASE_SERVICE_ROLE_KEY` contains the Supabase secret/service-role key (not the publishable/anon key), then run:

```sql
grant usage on schema public to service_role;
grant select, insert on table public.project_enquiries to service_role;
```

Restart the backend after changing its environment. Do not expose the service-role key in frontend variables.

The article-submission table intentionally has no public RLS policies; public submissions and published-only reads go through the backend service-role client. Create the founder's account in Supabase Auth, then add that user to `admin_users` in the SQL Editor, replacing the example email:

```sql
insert into public.admin_users (user_id, email)
select id, email
from auth.users
where email = 'founder@example.com'
on conflict (user_id) do update set email = excluded.email;
```

The backend verifies both the Supabase JWT and this membership row. Admin data requests go through authenticated backend routes; the service-role key remains server-side. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the backend only.

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for the frontend admin login.

The `/admin/` dashboard displays project enquiries, contact messages, and pending article submissions. Articles are not returned publicly until an administrator approves them. This project stores enquiries in `project_enquiries` (with service IDs in an array); it does not currently use separate `enquiries`, `enquiry_services`, `services`, or `internal_quotes` tables. The dashboard requires the migrations above, an Auth user with an `admin_users` row, and backend and frontend environment variables.

For local development, `FRONTEND_ORIGIN` accepts comma-separated origins. Keep both `http://localhost:5173` and `http://127.0.0.1:5173` if using the Vite command configured in this repository. For deployment, set the exact public frontend origin(s) on the backend host.

## Resend

Set `RESEND_API_KEY` and a verified `RESEND_FROM_EMAIL`. `RESEND_TO_EMAIL` defaults to `hammadqamar913@gmail.com` and can be overridden. Requests are saved before email delivery is attempted; the API reports whether its email notification was accepted, and the forms warn if it was not.

## Chatbot

Set `LLM_API_KEY` and `VITE_CHATBOT_ENABLED=true`. The backend key must remain server-side. If no key is configured, leave the frontend flag disabled.

## Run and deploy

Run frontend and backend together from the root, or run each folder separately. Deploy the Vite `dist` directory to a static host and deploy the Express API to a Node host with the backend environment configured.
