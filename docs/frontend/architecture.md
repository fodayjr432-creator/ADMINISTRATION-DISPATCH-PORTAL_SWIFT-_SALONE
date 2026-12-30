# Swift Salone Administration & Dispatch Portal — Frontend Architecture

**Product:** Swift Salone (TINKAX BILTƐK)  
**Application:** National Administration & Dispatch Portal  
**Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4  
**Authentication:** Supabase JWT bearer tokens; Django backend enforces all permissions  
**Backend:** `https://github.com/fodayjr432-creator/SWIFT_SALONE-BACKEND-Kamzy.git`

## 1. Layout

- `src/app/layout.tsx` — root layout, providers, fonts, metadata.
- `src/app/page.tsx` — unauthenticated root redirect to `/dashboard` or `/login`.
- `src/app/login/page.tsx` — staff sign-in screen using Supabase Auth.
- `src/app/(app)/layout.tsx` — application shell (`AppShell`).
- `src/app/(app)/dashboard/page.tsx` — National Operations Overview (Sprint 2 baseline).
- `src/app/(app)/pending/page.tsx` — honest pending-state placeholder for modules not yet implemented.

## 2. Feature-oriented structure

```
components/app            # shell, sidebar, header, navigation config
components/brand          # brand mark/wordmark
components/ui             # button, card, data state, page header
features/auth             # auth context, login form/screen
features/dashboard        # dashboard page, metric cards, coverage map, integration status
lib/api                   # typed fetch wrapper and error envelope
lib/auth                  # Supabase browser/server clients
lib/supabase              # browser/server client helpers
lib/query-provider.tsx    # TanStack Query provider
lib/utils.ts              # small helpers
middleware.ts             # Supabase session + route protection
```

Feature folders are added only when implemented: `dispatch`, `bookings`, `trips`, `drivers`, `vehicles`, `fleet`, `deliveries`, `finance`, `support`, `reports`, `staff`, `audit-logs`, `settings`.

## 3. Design system

- Tailwind CSS v4 with `@theme` brand tokens.
- Light-first professional operations palette.
- `BrandMark`/`BrandWordmark` used consistently.
- Responsive sidebar drawer on mobile; fixed sidebar on desktop.
- Loading, empty, error, pending, and forbidden states via `DataState`.
- No operational figures are fabricated; pending backend data is shown as pending.

## 4. API and authentication

- All Django calls go through `src/lib/api/client.ts` `apiFetch()`.
- Requests are proxied through Next.js rewrites (`/api/*` → `API_BACKEND_URL/api/*`) where configured.
- Bearer tokens come from Supabase Auth sessions, never hardcoded.
- Supabase service-role keys are never stored in frontend code or documentation.
- `middleware.ts` refreshes Supabase cookies and protects application routes.
- Frontend role checks are UI hints only; Django enforces authorization.

## 5. Backend gap convention

- If a backend endpoint exists, connect it.
- If a backend endpoint is planned but absent, render the interface and mark it pending/backend awaiting implementation.
- If business rules are not approved, do not invent thresholds, permissions, or workflows.
- If real data is unavailable, render loading/empty/unavailable states.

## 6. Known status

- Figma design access was not available in this environment; the UI is a functional baseline and must be reconciled against the approved Figma screens before design sign-off.
- Supabase environment variables are not configured in this workspace; real sign-in and protected-route behavior must be verified after credentials are provided.
- Backend administrative endpoints under `/api/v1/admin/` are not implemented yet; Sprint 2 dashboard shows honest pending states.