# SOLVEXTA Website

SOLVEXTA is a multi-page HTML, CSS, and JavaScript website built with Vite. Express provides the API, and Supabase provides database and administrator authentication.

## Quick start

1. Copy `.env.example` to `.env`.
2. Run `npm install` in the root, `frontend`, and `backend` folders.
3. Run `npm run dev` to start both services.
4. Open `http://localhost:5173`.

The backend runs at `http://localhost:4000`. Project and contact forms have an in-memory fallback without Supabase. Community article submissions require the Supabase setup described in `docs/SETUP.md`; submissions remain pending until an administrator approves them.

## Structure

- `frontend/`: static visitor and admin pages
- `backend/`: Express API and database integrations
- `shared/`: Zod schemas and constants
- `docs/`: setup and editing documentation
- `scripts/`: future one-off project helpers
