import { apiFetch, ApiError } from "@/lib/api/client";

export type PaginatedResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function fetchPaginated<T>(
  path: string,
  token: string,
  signal: AbortSignal | undefined,
  isItem: (item: unknown) => item is T,
): Promise<PaginatedResponse<T>> {
  const response = await apiFetch<unknown>(path, { token, signal });
  if (
    !isRecord(response) ||
    typeof response.count !== "number" ||
    !Number.isFinite(response.count) ||
    (typeof response.next !== "string" && response.next !== null) ||
    (typeof response.previous !== "string" && response.previous !== null) ||
    !Array.isArray(response.results) ||
    !response.results.every(isItem)
  ) {
    throw new ApiError({
      status: 502,
      code: "INVALID_BACKEND_RESPONSE",
      message: `The backend returned an invalid paginated response for ${path}.`,
    });
  }
  return response as PaginatedResponse<T>;
}
