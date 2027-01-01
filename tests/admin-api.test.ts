import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchStaff, updateStaff } from "@/features/staff/staff-api";
import { fetchRefunds, updateRefund } from "@/features/finance/finance-api";

const staffRecord = {
  id: 8,
  auth_user_id: "auth-user-id",
  role: "staff",
  region: "Western Area",
  is_active: true,
  account_status: "active",
  approved_by: "approver-id",
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-02T00:00:00Z",
};

const refundRecord = {
  id: 12,
  payment: 39,
  amount: "20.00",
  reason: "Customer request",
  status: "requested",
  processed_at: null,
  created_at: "2025-01-01T00:00:00Z",
};

function jsonResponse(payload: unknown) {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("staff and finance API contract", () => {
  it("requests paginated staff records and posts executive actions to the contract path", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({
        count: 1,
        next: null,
        previous: null,
        results: [staffRecord],
      }))
      .mockResolvedValueOnce(jsonResponse(staffRecord));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchStaff("test-access-token", 2)).resolves.toMatchObject({
      count: 1,
      results: [staffRecord],
    });
    await expect(updateStaff("test-access-token", 8, "approve")).resolves.toEqual(staffRecord);

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "/api/v1/admin/staff/?page=2&page_size=25",
      "/api/v1/admin/staff/8/approve/",
    ]);
  });

  it("uses paginated refunds and forwards an idempotency key for refund actions", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({
        count: 1,
        next: null,
        previous: null,
        results: [refundRecord],
      }))
      .mockResolvedValueOnce(jsonResponse({ id: 12, status: "approved" }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchRefunds("test-access-token", 1)).resolves.toMatchObject({
      count: 1,
      results: [refundRecord],
    });
    await expect(
      updateRefund("test-access-token", 12, "approve", "stable-refund-key"),
    ).resolves.toEqual({ id: 12, status: "approved" });

    const [, options] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "/api/v1/admin/refunds/?page=1&page_size=25",
      "/api/v1/admin/refunds/12/approve/",
    ]);
    expect(new Headers(options.headers).get("Idempotency-Key")).toBe("stable-refund-key");
  });
});
