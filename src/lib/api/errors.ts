import { ApiError } from "@/lib/api/client";

export type ApiErrorCategory =
  | "signed_out"
  | "forbidden"
  | "rate_limited"
  | "server_error"
  | "request_error"
  | "network_error";

export function classifyApiError(error: unknown): ApiErrorCategory {
  if (!(error instanceof ApiError)) return "network_error";
  if (error.status === 401) return "signed_out";
  if (error.status === 403) return "forbidden";
  if (error.status === 429) return "rate_limited";
  if (error.status >= 500) return "server_error";
  if (error.status === 0) return "network_error";
  return "request_error";
}
