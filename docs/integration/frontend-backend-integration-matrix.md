# Swift Salone Frontend/Backend Integration Matrix

This matrix records the supplied shared API contract and frontend implementation.
It does not imply that the concurrently changing backend branch or authenticated
end-to-end flow has been verified.

| Feature | Frontend route | Contract endpoint | Method | Auth/permission | Request/response contract | Frontend state | Verification |
|---|---|---|---|---|---|---|---|
| Readiness | Dashboard status | `/api/v1/ready/` | GET | Public | Backend readiness and checks | Actual request result | Previously observed locally; not re-verified in this task |
| Setup status | `/`, `/setup`, `/login` | `/api/v1/admin/setup/status/` | GET | Public | Backend-authoritative initialization status | Completed, required, in-progress, manual-review and unavailable are distinct | Mocked setup status tests; live status not verified in this task |
| Initial administrator | `/setup` via Next route | `/api/v1/admin/setup/initial-administrator/` | POST | `X-Bootstrap-Token`, `Idempotency-Key` | JSON: `{email, password, password_confirmation, full_name}` | Token is transient, forwarded only in the header; backend provisions and assigns role | Proxy tests mock Django; no setup endpoint invoked |
| Sign-in and identity | `/login` | Supabase Auth, then `/api/v1/admin/identity/me/` | POST, GET | Supabase bearer token | `{auth_user_id, platform_role, is_platform_staff}` | Only verified staff roles route into the portal | Not verified against a dedicated Supabase test project |
| Dashboard | `/dashboard` | `/api/v1/admin/dashboard/overview/` | GET | Bearer; executive | `{scope, generated_at, metrics, regions}`; nested count groups include `{total, by_status}` | Totals are rendered only after response-shape validation; active trips use `trips.by_status.in_progress` | Mocked API tests; no authenticated live request |
| Bookings | `/bookings` | `/api/v1/admin/bookings/` | GET | Bearer; executive, central | Paginated `{count, next, previous, results}`; query `status`, `service_type`, `search`, `page`, `page_size` (maximum 100). Contract statuses: `requested`, `quoted`, `assigned`, `accepted`, `arriving`, `in_progress`, `completed`, `cancelled`, `failed` | TanStack Query keyed by user/filters, debounced search, pagination | Mocked request implementation; local backend revision did not confirm the routed endpoint |
| Staff directory | `/staff` | `/api/v1/admin/staff/` | GET | Bearer; platform staff | Paginated staff fields: `id`, `auth_user_id`, `role`, `region`, `is_active`, `account_status`, `approved_by`, `created_at`, `updated_at` | Read-only for staff; action controls shown only to verified executives | Mocked API tests; no authenticated live request |
| Staff actions | `/staff` | `/api/v1/admin/staff/{id}/{approve\|reject\|activate\|suspend\|deactivate}/` | POST | Bearer; executive | Updated staff record | Confirmed actions; only allowed state transitions are offered | Not run against a live backend |
| Audit activity | Dashboard and `/audit` | `/api/v1/admin/audit/activity/` | GET | Bearer; executive | Paginated activity with actor, action, target, previous/new state, reason and timestamp | Read-only paginated feed | Mocked response and endpoint tests; no authenticated live request |
| Finance summary | Dashboard status and `/finance` | `/api/v1/admin/finance/summary/` | GET | Bearer; executive, central, finance | Payment/refund counts and `refund_amount_total` | Values rendered only from validated backend summary | Mocked API test; no authenticated live request |
| Refund directory | `/finance` | `/api/v1/admin/refunds/` | GET | Bearer; backend finance permissions | Paginated refunds: `id`, `payment`, `amount`, `reason`, `status`, `processed_at`, `created_at` | Paginated; empty/error/loading states distinct | Mocked API tests; no authenticated live request |
| Refund actions | `/finance` | `/api/v1/admin/refunds/{id}/{approve\|reject}/` | POST | Bearer; executive, finance | `Idempotency-Key` header | Stable key reused for retries of the same refund/action; role-gated controls | Mocked header test; not run against live backend |
| Dispatch aggregation | Dashboard | No endpoint in shared contract | — | — | No request schema | Explicitly pending; no operational figures fabricated | Not applicable |

## Error behavior

The client distinguishes expired/sign-out-required sessions (401), forbidden
roles (403), rate limiting (429), backend server failures (5xx), other request
errors and network failures. The UI does not treat an unavailable setup-status
response as evidence that setup is complete or as an authentication result.
Backend permissions remain authoritative; frontend role checks only control
navigation and visibility.

## Environment and test limits

- `API_BACKEND_URL` is server-side. `NEXT_PUBLIC_API_BASE_URL` uses the
  same-origin `/api/v1` rewrite. Supabase URL and anon/publishable key are the
  only Supabase values intended for the browser.
- No bootstrap token, service-role key or database URL belongs in frontend
  environment configuration.
- Vitest API tests use mocked responses. Live Django readiness and setup status
  are public endpoints; protected screens additionally require a test Supabase
  identity that is mapped to backend `UserProfile` and `PlatformStaff`.
- The isolated browser sign-in, bookings filters and sign-out flow remains
  unverified until the backend contract branch and dedicated test Supabase
  project are available. No production setup or provisioning was performed.
