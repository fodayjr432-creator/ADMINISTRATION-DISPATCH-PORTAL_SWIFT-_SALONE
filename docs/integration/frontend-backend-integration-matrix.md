# Frontend/Backend Integration Matrix — Swift Salone Admin Portal

**Status vocabulary**
- Existing backend endpoint — verified
- Frontend connected — tested
- Frontend implemented — awaiting backend
- Backend implementation in progress
- Contract requires clarification
- External integration required
- Blocked by business decision
- Tested end-to-end

| Feature | Frontend route/screen | Backend endpoint | Method | Auth | Required permission | Request schema | Response schema | Pagination | Error handling | Status | Outstanding dependency |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Backend readiness | Dashboard integration status | `/api/v1/ready/` | GET | Public | None | None | Health/checks object | No | `ApiError`/503 | Existing backend endpoint — verified | None |
| Root/session redirect | `/` | None | — | — | — | None | Redirect to `/login` or `/dashboard` | No | None | Frontend connected — tested | None |
| Staff sign-in | `/login` | Supabase Auth `/auth/v1/token?sign_in_with_password` | POST | Supabase session | None | Email/password | Supabase session | No | Supabase error mapped to UI | External integration required | `NEXT_PUBLIC_SUPABASE_URL`/`ANON_KEY` configured |
| National dashboard overview | `/dashboard` | `/api/v1/admin/dashboard/overview/` | GET | Bearer token | Admin/dashboard role | Query: date range, region | Overview/metrics object | Yes | 404/405/501 treated as pending | Frontend implemented — awaiting backend | Backend dashboard endpoint not implemented |
| Platform staff profile | `/staff` (planned) | `/api/v1/admin/identity/me/` | GET | Bearer token | Platform staff | None | Staff profile/roles/permissions/scope | No | `ApiError` | Frontend implemented — awaiting backend | Backend Phase 2 identity endpoints not implemented |
| Staff directory | `/staff` (planned) | `/api/v1/admin/identity/staff/` | GET | Bearer token | Executive/central/regional | Filters: status/role/region | Staff list | Yes | `ApiError` | Frontend implemented — awaiting backend | Backend Phase 2 staff endpoints not implemented |
| Staff approval/suspend/reactivate | `/staff` (planned) | `/api/v1/admin/identity/staff/{id}/approve|suspend|reactivate/` | POST | Bearer token | Executive/delegated | Reason/scope | Empty/updated record | No | Frontend implemented — awaiting backend | Business rules and backend endpoints not implemented |
| Role assignment/revocation | `/staff` (planned) | `/api/v1/admin/identity/staff/{id}/roles/` | POST | Bearer token | Executive/delegated | Role, requester/approver | Assignment record | No | `ApiError`, requester != approver | Frontend implemented — awaiting backend | Backend Phase 2 roles not implemented |
| Dispatch queue | `/dispatch` (planned) | `/api/v1/admin/dispatch/queue/` | GET | Bearer token | Dispatch/central/regional | Filters: status, region, age | Queue list | Yes | `ApiError`/409 | Frontend implemented — awaiting backend | Backend Phase 3 dispatch endpoints not implemented |
| Driver/vehicle eligibility | `/dispatch` (planned) | `/api/v1/admin/dispatch/eligible-drivers/`, `/eligible-vehicles/` | GET | Bearer token | Dispatch/central/regional | Context/filters | Eligible list | Yes | `ApiError` | Frontend implemented — awaiting backend | Backend Phase 3 eligibility endpoints not implemented |
| Assignment/create/reassign/cancel | `/dispatch` (planned) | `/api/v1/admin/dispatch/assignments/...` | POST/GET | Bearer token | Dispatch/central/regional | Assignment payload | Assignment record | Yes | `ApiError`/409/idempotency | Frontend implemented — awaiting backend | Backend Phase 3 assignment reuse not implemented |
| Customer management | `/customers` (planned) | `/api/v1/admin/customers/...` | GET/POST | Bearer token | Executive/central/regional/support | Customer filters/reasons | Customer records | Yes | `ApiError` | Frontend implemented — awaiting backend | Backend Phase 3 customer endpoints not implemented |
| Driver management | `/drivers` (planned) | `/api/v1/admin/drivers/...` | GET/POST | Bearer token | Executive/central/regional/ops | Verification filters/reasons | Driver records | Yes | `ApiError` | Frontend implemented — awaiting backend | Driver verification rules require business approval |
| Fleet/vehicle oversight | `/fleet` (planned) | `/api/v1/admin/fleet/companies/...`, `/vehicles/...` | GET/POST | Bearer token | Executive/central/regional/finance/ops | Company/vehicle filters | Fleet records | Yes | `ApiError` | Frontend implemented — awaiting backend | Backend Phase 3 fleet endpoints not implemented |
| Finance summary/transactions | `/finance` (planned) | `/api/v1/admin/finance/summary/`, `/transactions/` | GET | Bearer token | Finance/executive | Filters: date/status/region | Finance records | Yes | `ApiError` | Frontend implemented — awaiting backend | Backend Phase 4 finance endpoints not implemented |
| Refund approval/rejection | `/finance` (planned) | `/api/v1/admin/finance/refund-requests/{id}/approve|reject/` | POST | Bearer token | Finance only, independent | Idempotency key, reason | Approval record | No | `ApiError`/idempotency | Frontend implemented — awaiting backend | Business approval thresholds and separation of duties required |
| Support cases | `/support` (planned) | `/api/v1/admin/support/cases/...` | GET/POST/PATCH | Bearer token | Support/central/regional | Case payload/create | Case record | Yes | `ApiError` | Frontend implemented — awaiting backend | Case lifecycle/retention rules require business approval |
| Audit logs | `/audit-logs` (planned) | `/api/v1/admin/audit-logs/...` | GET | Bearer token | Executive/central/regional/finance/ops/support | Actor/action/resource/date | Audit records | Yes | `ApiError` | Frontend implemented — awaiting backend | Backend audit read/export not implemented |
| Administrative notifications | `/notifications` (planned) | `/api/v1/admin/notifications/` | GET/POST | Bearer token | Staff/role/audience | Notification payload | Notification record | Yes | `ApiError` | Frontend implemented — awaiting backend | External notification providers not verified |
| Existing customer profile | Planned integration | `/api/v1/customers/profile/me/` | GET | Bearer token | Customer | None | Customer profile | No | `ApiError` | Contract requires clarification | Backend existing endpoint; frontend not yet connected |
| Existing bookings/trips/fleet/notifications | Planned integration | `/api/v1/bookings/`, `/api/v1/trips/`, `/api/v1/fleet/...`, `/api/v1/notifications/` | GET/POST | Bearer token | Role-scoped | Existing serializers | Existing responses | Yes | `ApiError` | Contract requires clarification | Reuse existing backend; no new backend logic |

## Notes

- Endpoint names under `/api/v1/admin/` are proposed in the backend Phase 1 technical design and are not yet implemented. Do not treat them as operational.
- Do not invent request/response schemas; confirm against `apps/*/api/views.py`, serializers, and permissions before connecting each screen.
- Supabase Auth is external to Django; the frontend obtains the bearer token from Supabase and Django validates it.
- Regional boundaries, finance thresholds, and support SLAs are unresolved business decisions and are not represented as implemented behaviour.