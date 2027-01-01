import { apiFetch, ApiError } from "@/lib/api/client";
import { fetchPaginated, type PaginatedResponse } from "@/lib/api/pagination";

export type RefundRecord = {
  id: number | string;
  payment: number | string;
  amount: string;
  reason: string;
  status: string;
  processed_at: string | null;
  created_at: string;
};

export type RefundAction = "approve" | "reject";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRefundRecord(value: unknown): value is RefundRecord {
  return (
    isRecord(value) &&
    (typeof value.id === "number" || typeof value.id === "string") &&
    (typeof value.payment === "number" || typeof value.payment === "string") &&
    typeof value.amount === "string" &&
    typeof value.reason === "string" &&
    typeof value.status === "string" &&
    (typeof value.processed_at === "string" || value.processed_at === null) &&
    typeof value.created_at === "string"
  );
}

export function fetchRefunds(
  token: string,
  page: number,
  signal?: AbortSignal,
): Promise<PaginatedResponse<RefundRecord>> {
  return fetchPaginated(
    `/admin/refunds/?page=${page}&page_size=25`,
    token,
    signal,
    isRefundRecord,
  );
}

export async function updateRefund(
  token: string,
  id: number | string,
  action: RefundAction,
  idempotencyKey: string,
): Promise<{ id: number | string; status: string }> {
  const response = await apiFetch<unknown>(
    `/admin/refunds/${encodeURIComponent(String(id))}/${action}/`,
    {
      token,
      method: "POST",
      idempotencyKey,
    },
  );
  if (
    !isRecord(response) ||
    (typeof response.id !== "number" && typeof response.id !== "string") ||
    typeof response.status !== "string"
  ) {
    throw new ApiError({
      status: 502,
      code: "INVALID_BACKEND_RESPONSE",
      message: "The backend returned an invalid refund action response.",
    });
  }
  return { id: response.id, status: response.status };
}
