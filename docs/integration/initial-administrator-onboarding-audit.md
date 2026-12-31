# Initial Administrator Onboarding Audit — Swift Salone Admin Portal

## 1. Current login implementation
Frontend login is at `/login` (`src/app/login/page.tsx`, `src/features/auth/login-form.tsx`). It uses Supabase browser client `signInWithPassword` with email/password. On success it redirects to `/dashboard`. No registration, invitation, or password reset UI exists.

## 2. Authentication provider and actual login flow
Provider: Supabase Auth. Browser client from `src/lib/supabase/client.ts`; server client from `src/lib/supabase/server.ts`. Session managed by Supabase JS/SSR. Middleware (`src/middleware.ts`) protects routes. Django validates Supabase bearer tokens.

## 3. Current administrator authorization mechanism
Frontend does not perform real authorization. `AuthContext` only tracks Supabase session/user. Role/permission/scope enforcement is delegated to Django backend. No frontend-only admin role checks grant access.

## 4. Whether account registration exists
No. Only sign-in. No public registration, invitation acceptance, or first-time setup flow in frontend.

## 5. Why current system only displays sign-in
Implementation only includes `signInWithPassword`. No provisioning or invitation endpoints are integrated.

## 6. Whether first administrator can currently be provisioned
Not verified from frontend. No secure first-administrator provisioning mechanism is exposed in frontend. Backend dependency.

## 7. Backend dependencies and missing capabilities
Need backend-supported, explicitly authorized first Platform Executive provisioning (e.g. secure bootstrap command/endpoint with secret, invitation flow, or admin-created staff record). Also need endpoint to fetch current staff profile/roles (`/api/v1/admin/identity/me/`), not yet implemented.

## 8. Recommended secure first-administrator onboarding flow
Provision first Platform Executive through backend-controlled secure process (CLI/management command or protected bootstrap endpoint requiring one-time secret), then user signs in via Supabase. Frontend only adds sign-in and, if backend supports it, invitation/password-reset flows. No public registration.

## 9. Exact frontend work required
- Keep sign-in only unless backend exposes invitation/password reset.
- Add clear unconfigured/no-admin message only if backend provides status endpoint.
- Integrate backend staff profile fetch and redirect unauthorized users.
- Handle authenticated-but-no-staff-record state with safe error message.

## 10. Exact backend work required
- Implement secure first-administrator provisioning mechanism.
- Implement Supabase-to-Django staff identity linking and role assignment.
- Implement `/api/v1/admin/identity/me/` and related endpoints.
- Implement invitation/password reset if desired.

## Conclusion
How can owner securely create first Platform Executive account and log in? Only after backend provides a verified secure provisioning process; then sign in at `/login`. Frontend cannot create the first administrator.
