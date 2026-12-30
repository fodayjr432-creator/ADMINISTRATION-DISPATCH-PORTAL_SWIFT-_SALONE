# Swift Salone Admin Portal — Setup

## Prerequisites

- Node.js 20+ and npm.
- Django backend running or `API_BACKEND_URL` pointing to it.
- Supabase project configured for the same backend environment.

## Install

```bash
npm install
```

## Environment variables

Copy `.env.example` to `.env.local` and fill Supabase values. Never commit real secrets.

```env
API_BACKEND_URL=http://127.0.0.1:8000
NEXT_PUBLIC_API_BASE_URL=/api/v1
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<public anon key>
```

## Run

```bash
npm run dev      # dev server on http://localhost:3000
npm run build    # production build
npm run typecheck
npm run lint
```

## Authentication notes

- The frontend uses Supabase Auth directly and sends the Supabase access token as a bearer token to Django.
- Django validates the Supabase JWT and enforces platform/fleet/customer/driver authorization.
- Configure `CORS` on Django if not using the Next.js API rewrite proxy.
- Do not put Supabase service-role keys or database credentials in `.env.local`.

## Backend dependencies

- `/api/v1/ready/` — backend readiness (used by dashboard integration status).
- `/api/v1/admin/dashboard/overview/` — planned; not implemented yet.
- `/api/v1/admin/identity/...` — planned; not implemented yet.
- Other `/api/v1/admin/...` endpoints are planned in the backend Phase 1 design and tracked in `docs/integration/frontend-backend-integration-matrix.md`.