# Solvexta — Architecture & Build Plan

## Principles
1. **Database is the source of truth** for services, packages, prices, content. No price in any component.
2. **Server decides money.** Checkout accepts only `package_id` + `currency`; the server reads `package_prices`, applies coupons/tax, snapshots into `order_items`.
3. **Browser = read-only + own rows.** RLS allows public catalogue reads and a customer's own data. Every other write goes through server routes / actions using the service role (never shipped to client).
4. **Orders become `paid` only from a verified webhook** (`payment_webhook_events` gives idempotency + audit).
5. **Adapters, not vendors.** `PaymentGateway` interface; Tap / PayTabs / Moyasar are swappable implementations.

## Folder structure
```
src/
  app/
    (marketing)/ page.tsx, services/[slug], pricing, about, portfolio, contact, get-a-quote, faq, legal/*
    (account)/   login, register, dashboard/{projects,orders,quotations,payments,files,messages,settings}
    admin/       overview, services, packages, requests, quotations, orders, customers, content, promotions, settings
    api/         quote, checkout, webhooks/[provider], upload, currency
  components/    ui/ (shadcn), marketing/, account/, admin/
  lib/
    supabase/    browser.ts, server.ts, admin.ts (service role, server-only)
    pricing/     detect-currency.ts, get-prices.ts, format-money.ts
    payments/    gateway.ts (interface), tap.ts, paytabs.ts, moyasar.ts, manual.ts
    email/       resend.ts, templates/
    validation/  zod schemas shared by forms and API
    security/    rate-limit.ts, turnstile.ts, upload-rules.ts, audit.ts
  middleware.ts  (session refresh, /admin role guard, currency cookie)
supabase/migrations/  001_core_schema.sql, 002_seed_catalogue.sql
```

## Currency flow
Cookie `svx_currency` > server geo (Vercel/Cloudflare `cf-ipcountry` header, no third-party call) > default USD.
UAE + GCC (AE, SA, QA, KW, BH, OM) → AED; everything else → USD. Selector overrides and sets the cookie.

## Storage
Private buckets `uploads` and `deliverables`; access only via short-lived signed URLs after an ownership check.

## Phases
1. Design system, marketing pages, services/pricing reading from DB  ← next
2. Auth, customer dashboard, quote form + uploads
3. Admin, package/price management, quotations
4. Payments, orders, emails
5. SEO, security hardening, tests, deployment docs

## Before go-live
- Set real prices in `package_prices` (none are seeded on purpose).
- Fill features per package and the "since 2022" claim only if verifiable.
- Gateway merchant approval before live payments.
