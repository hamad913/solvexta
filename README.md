# Solvexta: backend

Next.js (App Router) + Supabase. This package is the complete backend: database, pricing/currency engine, quotes, uploads,
checkout, payment webhooks, admin APIs, emails. The UI (see the design brief) consumes it.

## 1. Setup
1. Create a Supabase project. In the SQL editor run, in order: `supabase/migrations/001_core_schema.sql`, `002_seed_catalogue.sql`, `003_storage_settings_extras.sql`, `004_complete_service_pricing.sql`.
2. `cp .env.example .env.local` and fill in the values (Supabase URL, anon key, **service-role key (server only)**).
3. Configure email delivery in `.env.local`: set `RESEND_API_KEY` and an `EMAIL_FROM` address verified in Resend. Without `RESEND_API_KEY`, emails are only logged as dry runs and are not delivered. Set `ADMIN_NOTIFY_EMAIL` to receive inquiry notifications (optional).
4. `npm install && npm run dev`.
5. Supabase Auth: enable Email provider and set Site URL / redirect URLs to your domain.
6. Create your account via sign-up, then promote yourself (SQL editor):
   `update profiles set role='admin' where id=(select id from auth.users where email='you@example.com');`
7. The pricing migration seeds the six services, three packages per service, their USD/AED prices, descriptions and inclusions. Staff can later update package details with `PATCH /api/admin/packages/{id}`.

## 2. Payments
- `PAYMENT_PROVIDER=manual` (default): bank transfer only. Enable in `website_settings` key `private.bank_transfer` → `{"enabled":true,"instructions":"..."}`. Staff confirm via `POST /api/admin/orders/{id}/mark-paid`.
- `PAYMENT_PROVIDER=tap` + `TAP_SECRET_KEY=sk_test_...`: Tap hosted checkout (sandbox). Register webhook URL `https://YOUR_DOMAIN/api/webhooks/tap` in the Tap dashboard.
  **Do not use live keys before Tap approves your merchant account.**
- Orders become `paid` only inside `settlePayment()`, after a server-to-server lookup of the charge (status, amount, currency).
- PayTabs/Moyasar: implement `PaymentGateway` (src/lib/payments/gateway.ts) and register it in `payments/index.ts`.

## 3. API map
| Endpoint | Who | Purpose |
|---|---|---|
| GET `/api/catalogue` | public | Services + packages priced in visitor's currency |
| POST `/api/currency` | public | Manual currency override (cookie `svx_currency`) |
| POST `/api/upload` → PUT to signed URL | public (quote) / staff (deliverable) | Validated direct-to-storage upload |
| POST `/api/quote` | public/guest | Project request + files, emails |
| POST `/api/checkout` | public/guest/user | `{packageId}` or `{quotationId}`, `method: card|bank_transfer`, optional `couponCode` |
| POST `/api/webhooks/[provider]` | gateway | Verified payment settlement |
| POST `/api/files`, GET `/api/files/[id]` | user/staff | Register file; authorised signed download |
| GET/POST `/api/messages` | user/staff | Support messages |
| POST `/api/orders/[id]/revision` | customer | Revision request, enforced vs package limit |
| GET `/api/account/export`, POST `/api/account/delete-request` | user | Data export / deletion request |
| POST `/api/contact` | public | Contact form → admin email |
| PATCH `/api/admin/packages/[id]` | staff | Copy, prices (USD/AED), features, flags |
| PATCH `/api/admin/requests/[id]` | staff | Inquiry status, notes, assignment |
| POST `/api/admin/quotations` | staff | Create + email quotation |
| PATCH `/api/admin/orders/[id]` | staff | Status, notes, notify customer |
| POST `/api/admin/orders/[id]/mark-paid` | staff | Confirm bank transfer |
| POST `/api/admin/orders/[id]/refund` | admin | Full/partial refund |

Server-side helpers for pages: `resolveCurrency()` and `getCatalogue()/getService()` (lib/pricing).

## 4. Security model
- Browser gets only the anon key. All sensitive writes use the service role in server code after `requireUser/requireStaff/requireAdmin` (role read from DB each time).
- RLS: public catalogue read-only; customers read only their own rows; payments/coupons/webhook events/audit are staff-only.
- Prices, currency, discounts and tax are computed server-side. The checkout body carries IDs only.
- Files: private buckets, type/size allow-list, signed URLs (60 s) after an ownership check. Customer cards are never handled (hosted checkout).
- Rate limits (in-memory; use Upstash/Cloudflare rules when running multiple instances), honeypot, optional Turnstile, audit log on admin actions, security headers in `next.config.mjs`.
- Enable Supabase daily backups (Pro plan) or schedule `pg_dump`.

## 5. Test checklist (from the brief)
Currency: AED is the default; POST `/api/currency` stores a visitor's AED or USD preference and `/api/catalogue` returns prices in that currency.
Then: guest quote with file → admin sends quotation → pay in Tap sandbox → webhook marks paid → emails sent → revision limit blocks extra revisions → admin refund.

## Known limits
- Recurring billing (`subscriptions`, monthly packages) is modelled in the schema, but the gateway recurring flow is not implemented: monthly packages are currently charged as a first payment. Add after the gateway is approved.
- Tap webhook trust relies on the server-side charge lookup rather than the `hashstring` header (can be added as a second check).
- Email-verification/password-reset emails use Supabase Auth's built-in mailer: point Supabase SMTP at Resend and customise templates in the Supabase dashboard.

## 6. Frontend (Phase 1 UI)
Pages: `/` home · `/services` hub · `/services/[slug]` · `/pricing` · `/portfolio` · `/get-a-quote` (6-step form) · `/contact` · `/about` · `/faq`.
Design tokens live in `tailwind.config.ts` (ivory/stone/navy/cobalt palette from the design brief); fonts are Manrope + Inter via `next/font`.
- Prices always come from the database through `getCatalogue()`; the AED-default currency selector saves a USD/AED preference through `/api/currency` then refreshes server-rendered prices.
- Portfolio, testimonials and FAQs come from the database; sections with no real content are hidden (no fake work or reviews).
- "Since 2022" copy is off until you set `SINCE_YEAR = 2022` in `src/lib/site.ts` (only once it's verifiable).
- Portfolio `image_path` is used as an image URL for now (admin UI will upload to a public bucket later).
- Not built yet: login/register, customer dashboard, admin UI, legal pages (Terms, Privacy, Refund, Cookie) and the pricing comparison table.
