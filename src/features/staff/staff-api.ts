import { apiFetch, ApiError } from "@/lib/api/client";
import { fetchPaginated, type PaginatedResponse } from "@/lib/api/pagination";

export type StaffRecord = {
  id: number | string;
  auth_user_id: string;
  role: string;
  region: string;
  is_active: boolean;
  account_status: string;
  approved_by: string | null;
  created_at: string;
  updated_at: string;
};

export type StaffAction =
  | "approve"
  | "reject"
  | "activate"
  | "suspend"
  | "deactivate";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isStaffRecord(value: unknown): value is StaffRecord {
  return (
    isRecord(value) &&
    (typeof value.id === "number" || typeof value.id === "string") &&
    typeof value.auth_user_id === "string" &&
    typeof value.role === "string" &&
    typeof value.region === "string" &&
    typeof value.is_active === "boolean" &&
    typeof value.account_status === "string" &&
    (typeof value.approved_by === "string" || value.approved_by === null) &&
    typeof value.created_at === "string" &&
    typeof value.updated_at === "string"
  );
}

export function fetchStaff(
  token: string,
  page: number,
  signal?: AbortSignal,
): Promise<PaginatedResponse<StaffRecord>> {
  return fetchPaginated(
    `/admin/staff/?page=${page}&page_size=25`,
    token,
    signal,
    isStaffRecord,
  );
}

export async function updateStaff(
  token: string,
  id: number | string,
  action: StaffAction,
): Promise<StaffRecord> {
  const response = await apiFetch<unknown>(
    `/admin/staff/${encodeURIComponent(String(id))}/${action}/`,
    { token, method: "POST" },
  );
  if (!isStaffRecord(response)) {
    throw new ApiError({
      status: 502,
      code: "INVALID_BACKEND_RESPONSE",
      message: "The backend returned an invalid staff record.",
    });
  }
  return response;
}
