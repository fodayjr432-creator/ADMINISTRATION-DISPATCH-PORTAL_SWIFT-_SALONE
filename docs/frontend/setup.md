# Swift Salone Admin Portal — Setup

## Prerequisites

- Node.js 20+ and npm.
- Django backend running or `API_BACKEND_URL` pointing to it.
- Supabase project configured for the same backend environment.

## Install

```bash
npm ci
```

## Environment variables

Copy `.env.example` to `.env.local` and replace its placeholders with values for
an isolated development/test environment. Never commit real secrets.

```env
API_BACKEND_URL=http://127.0.0.1:8000
NEXT_PUBLIC_API_BASE_URL=/api/v1
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<public anon key>
```

`API_BACKEND_URL` is server-side only. Only the Supabase project URL and
publishable/anon key are browser-visible. Do not configure a service-role key,
database URL, or bootstrap token in the frontend.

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
- `/api/v1/admin/setup/status/` — public setup initialization status.
- `/api/v1/admin/setup/initial-administrator/` — bootstrapped initial administrator provisioning.
- `/api/v1/admin/identity/me/` — authenticated backend staff identity.
- `/api/v1/admin/dashboard/overview/` — authenticated platform-staff dashboard metrics.
- `/api/v1/admin/audit/activity/` — authenticated platform-staff audit activity.
- `/api/v1/admin/bookings/` — authenticated, paginated booking directory.
- `/api/v1/admin/staff/` — authenticated staff directory and executive actions.
- `/api/v1/admin/finance/summary/` and `/api/v1/admin/refunds/` — authorized finance data and idempotent refund actions.

## Setup status behavior

The backend status payload is authoritative. The frontend blocks setup when
`setup_completed`, `manual_review_required`, `consistent` is false,
`setup_state_available` is false, or `setup_in_progress` is true. A stale
attempt is treated as manual review. Backend network and JSON failures render
a service-unavailable state; they never infer that setup is complete.

The initial setup request requires `email`, `password`,
`password_confirmation`, and `full_name`. The owner enters the bootstrap token
for the single setup request. The browser sends it to the same-origin Next.js
proxy, which removes it from the JSON payload and forwards it only as
`X-Bootstrap-Token`. It is not stored in browser or server environment
configuration. The proxy also forwards the required `Idempotency-Key`.

Passwords must be at least 12 characters, contain a letter and digit, and
pass Django similarity and common-password validation. Password confirmation
must exactly match.

The backend setup status must report that setup is required before the form is
rendered. A completed, inconsistent, manual-review, in-progress, invalid or
unavailable status does not enable another setup attempt.

API contract tests use mocked responses. An authenticated integration test
requires an isolated local backend and dedicated Supabase test project; do not
use production credentials or create a production administrator.