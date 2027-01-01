# Swift Salone Administration & Dispatch Portal

**Product:** Swift Salone by TINKAX BILTƐK  
**Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS v4  
**Backend:** Django REST Framework

This repository contains only the Administration & Dispatch Portal frontend. Fleet,
Delivery, Customer and Driver applications are separate products and do not belong
in this repository.

## Status

The frontend is wired to the shared `/api/v1` integration contract for setup,
Supabase-backed sign-in, backend identity, dashboard, bookings, staff, audit and
finance. The latest backend branch and a dedicated test Supabase project were not
available for authenticated end-to-end verification. In particular, the local
read-only backend revision does not yet confirm the routed admin bookings endpoint.
No administrator was created and no production credentials were used.

## Getting started

1. Use Node.js 20.9 or newer.
2. Run `npm ci`.
3. Copy `.env.example` to `.env.local` and set the backend origin and the public
   Supabase Auth project URL/anon key for an isolated test environment.
4. Start the frontend with `npm run dev`.

The Django backend origin (`API_BACKEND_URL`) is server-side configuration.
`NEXT_PUBLIC_API_BASE_URL` points to the same-origin rewrite proxy. Only the
Supabase URL and publishable/anon key are browser-visible. Do not configure a
service-role key, database URL or bootstrap token in frontend environment files.

See [setup instructions](./docs/frontend/setup.md) and the
[frontend/backend integration matrix](./docs/integration/frontend-backend-integration-matrix.md).

## Authentication and setup

- Supabase Auth issues the access token; the frontend sends it as a bearer token
  to Django.
- The frontend checks `/api/v1/admin/identity/me/` and uses the returned role to
  choose allowed routes. Django remains authoritative for every operation.
- The backend setup status controls whether `/setup` can show the first-account
  form. The owner enters the bootstrap token for that request; the frontend does
  not save it. The Next.js route forwards it only in `X-Bootstrap-Token`.
- Setup payloads include `password_confirmation`; the proxy validates and forwards
  the idempotency key and only approved backend fields.

## Validation

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

The API tests use mocked responses. They do not prove live Django, Supabase Auth,
or browser sign-in behavior. Use only a dedicated isolated backend and Supabase
test project for end-to-end checks; never provision a production administrator.
