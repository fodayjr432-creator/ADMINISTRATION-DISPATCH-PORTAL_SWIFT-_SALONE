import { apiFetch, ApiError } from "@/lib/api/client";

export type DashboardOverview = {
  scope?: string;
  generated_at?: string;
  metrics?: Record<string, unknown>;
  regions?: unknown[];
};

export type DashboardOverviewResult = {
  data: DashboardOverview | null;
  reason: "ok" | "unavailable" | "forbidden" | "error";
};

export async function fetchDashboardOverview(
  token: string,
  signal?: AbortSignal,
): Promise<DashboardOverviewResult> {
  try {
    const data = await apiFetch<DashboardOverview>("/admin/dashboard/overview/", {
      token,
      signal,
    });
    return { data, reason: "ok" };
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 404 || error.status === 405 || error.status === 501) {
        return { data: null, reason: "unavailable" };
      }
      if (error.status === 403) {
        return { data: null, reason: "forbidden" };
      }
    }
    return { data: null, reason: "error" };
  }
}
