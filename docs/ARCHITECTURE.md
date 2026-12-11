# Architecture

## Request flow

Project or contact form -> `api-client.js` -> Express route -> shared Zod validation -> controller -> service -> repository -> Supabase. Database queries exist only in repository files.

Article submissions use the same validated API flow. Public article reads are limited to approved submissions; review queue and approve/reject actions require the existing Supabase-authenticated administrator allowlist.

The chatbot request follows the form -> API client -> chatbot route -> shared chatbot schema -> chatbot service -> server-only AI provider path.

## Dependencies

- Vite builds static multi-page HTML and bundles vanilla JavaScript.
- `vite-plugin-handlebars` includes shared header, footer, and metadata partials.
- Express exposes public and protected API routes.
- Zod provides shared request validation.
- Supabase stores records and authenticates administrators.
- Resend sends optional notifications.
