import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fetchAuditActivity,
  fetchDashboardOverview,
  fetchFinanceSummary,
} from "@/features/dashboard/dashboard-api";

const overview = {
  scope: "national",
  generated_at: "2025-01-01T00:00:00Z",
  metrics: {
    customers: 10,
    drivers: 5,
    vehicles: 4,
    users: 20,
    platform_staff: 3,
    bookings: { total: 15, by_status: { requested: 2 } },
    trips: { total: 7, by_status: { in_progress: 2 } },
    deliveries: { total: 1, by_status: {} },
    finance: {},
  },
  regions: [],
};

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("dashboard API contract", () => {
  it("uses the overview endpoint and validates its nested response shape", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(overview));
    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchDashboardOverview("test-access-token");
    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];

    expect(result).toEqual({ data: overview, reason: "ok" });
    expect(url).toBe("/api/v1/admin/dashboard/overview/");
    expect(new Headers(options.headers).get("Authorization")).toBe(
      "Bearer test-access-token",
    );
  });

  it.each([
    [401, "signed_out"],
    [403, "forbidden"],
    [429, "rate_limited"],
    [503, "server_error"],
  ] as const)("preserves HTTP %s as the %s overview state", async (status, reason) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ detail: "No access." }, status)));
    await expect(fetchDashboardOverview("test-access-token")).resolves.toEqual({
      data: null,
      reason,
    });
  });

  it("rejects a response that does not match the backend overview contract", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({
      metrics: { trips: 5 },
    })));
    await expect(fetchDashboardOverview("test-access-token")).resolves.toEqual({
      data: null,
      reason: "invalid_response",
    });
  });

  it("uses the contract audit and finance endpoints", async () => {
    const audit = {
      count: 1,
      next: null,
      previous: null,
      results: [{
        id: 1,
        actor_id: null,
        action: "staff.approve",
        target_type: "PlatformStaff",
        target_id: "staff-1",
        previous_state: "pending",
        new_state: "approved",
        reason: "",
        created_at: "2025-01-01T00:00:00Z",
      }],
    };
    const finance = {
      total_payments: 4,
      pending_payments: 1,
      verified_payments: 2,
      failed_payments: 1,
      total_refunds: 2,
      pending_refunds: 1,
      completed_refunds: 1,
      refund_amount_total: "10.00",
    };
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse(audit))
      .mockResolvedValueOnce(jsonResponse(finance));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchAuditActivity("test-access-token")).resolves.toEqual(audit);
    await expect(fetchFinanceSummary("test-access-token")).resolves.toEqual(finance);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "/api/v1/admin/audit/activity/?page=1&page_size=10",
      "/api/v1/admin/finance/summary/",
    ]);
  });
});
