import { apiFetch, ApiError } from "@/lib/api/client";
import { classifyApiError } from "@/lib/api/errors";

type StatusCounts = Record<string, number>;

export type DashboardOverview = {
  scope: string;
  generated_at: string;
  metrics: {
    customers: number;
    drivers: number;
    vehicles: number;
    users: number;
    platform_staff: number;
    bookings: { total: number; by_status: StatusCounts };
    trips: { total: number; by_status: StatusCounts };
    deliveries: { total: number; by_status: StatusCounts };
    finance: Record<string, unknown>;
  };
  regions: Array<Record<string, unknown>>;
};

export type DashboardOverviewReason =
  | "ok"
  | "unavailable"
  | "signed_out"
  | "forbidden"
  | "rate_limited"
  | "server_error"
  | "invalid_response"
  | "error";

export type DashboardOverviewResult = {
  data: DashboardOverview | null;
  reason: DashboardOverviewReason;
};

export type AuditActivity = {
  id: number;
  actor_id: string | null;
  action: string;
  target_type: string;
  target_id: string;
  previous_state: unknown;
  new_state: unknown;
  reason: string;
  created_at: string | null;
};

export type PaginatedResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type FinanceSummary = {
  total_payments: number;
  pending_payments: number;
  verified_payments: number;
  failed_payments: number;
  total_refunds: number;
  pending_refunds: number;
  completed_refunds: number;
  refund_amount_total: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStatusCounts(value: unknown): value is StatusCounts {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (count) => typeof count === "number" && Number.isFinite(count),
    )
  );
}

function isCountGroup(
  value: unknown,
): value is { total: number; by_status: StatusCounts } {
  return (
    isRecord(value) &&
    typeof value.total === "number" &&
    Number.isFinite(value.total) &&
    isStatusCounts(value.by_status)
  );
}

export function isDashboardOverview(value: unknown): value is DashboardOverview {
  if (!isRecord(value) || !isRecord(value.metrics)) return false;
  const { metrics } = value;
  return (
    typeof value.scope === "string" &&
    typeof value.generated_at === "string" &&
    ["customers", "drivers", "vehicles", "users", "platform_staff"].every(
      (key) => typeof metrics[key] === "number" && Number.isFinite(metrics[key]),
    ) &&
    isCountGroup(metrics.bookings) &&
    isCountGroup(metrics.trips) &&
    isCountGroup(metrics.deliveries) &&
    isRecord(metrics.finance) &&
    Array.isArray(value.regions)
  );
}

function isAuditActivity(value: unknown): value is AuditActivity {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    (typeof value.actor_id === "string" || value.actor_id === null) &&
    typeof value.action === "string" &&
    typeof value.target_type === "string" &&
    typeof value.target_id === "string" &&
    "previous_state" in value &&
    "new_state" in value &&
    typeof value.reason === "string" &&
    (typeof value.created_at === "string" || value.created_at === null)
  );
}

function isPaginatedResponse<T>(
  value: unknown,
  isItem: (item: unknown) => item is T,
): value is PaginatedResponse<T> {
  return (
    isRecord(value) &&
    typeof value.count === "number" &&
    (typeof value.next === "string" || value.next === null) &&
    (typeof value.previous === "string" || value.previous === null) &&
    Array.isArray(value.results) &&
    value.results.every(isItem)
  );
}

function isFinanceSummary(value: unknown): value is FinanceSummary {
  return (
    isRecord(value) &&
    [
      "total_payments",
      "pending_payments",
      "verified_payments",
      "failed_payments",
      "total_refunds",
      "pending_refunds",
      "completed_refunds",
    ].every((key) => typeof value[key] === "number" && Number.isFinite(value[key])) &&
    typeof value.refund_amount_total === "string"
  );
}

function invalidResponse(endpoint: string): ApiError {
  return new ApiError({
    status: 502,
    code: "INVALID_BACKEND_RESPONSE",
    message: `The backend returned an invalid response for ${endpoint}.`,
  });
}

export async function fetchDashboardOverview(
  token: string,
  signal?: AbortSignal,
): Promise<DashboardOverviewResult> {
  try {
    const data = await apiFetch<unknown>("/admin/dashboard/overview/", {
      token,
      signal,
    });
    return isDashboardOverview(data)
      ? { data, reason: "ok" }
      : { data: null, reason: "invalid_response" };
  } catch (error) {
    if (error instanceof ApiError && [404, 405, 501].includes(error.status)) {
      return { data: null, reason: "unavailable" };
    }

    const category = classifyApiError(error);
    if (category === "signed_out" || category === "forbidden" ||
      category === "rate_limited" || category === "server_error") {
      return { data: null, reason: category };
    }
    return { data: null, reason: "error" };
  }
}

export async function fetchAuditActivity(
  token: string,
  signal?: AbortSignal,
): Promise<PaginatedResponse<AuditActivity>> {
  const response = await apiFetch<unknown>(
    "/admin/audit/activity/?page_size=10",
    { token, signal },
  );
  if (!isPaginatedResponse(response, isAuditActivity)) {
    throw invalidResponse("/admin/audit/activity/");
  }
  return response;
}

export async function fetchFinanceSummary(
  token: string,
  signal?: AbortSignal,
): Promise<FinanceSummary> {
  const response = await apiFetch<unknown>("/admin/finance/summary/", {
    token,
    signal,
  });
  if (!isFinanceSummary(response)) {
    throw invalidResponse("/admin/finance/summary/");
  }
  return response;
}
