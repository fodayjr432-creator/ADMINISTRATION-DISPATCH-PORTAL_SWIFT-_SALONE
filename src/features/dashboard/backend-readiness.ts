import { apiFetch, ApiError } from "@/lib/api/client";

export type BackendReadiness = {
  status: "ready" | "unavailable";
  checks?: {
    database?: "ok" | "unavailable";
  };
};

export async function fetchBackendReadiness(signal?: AbortSignal): Promise<BackendReadiness> {
  try {
    const payload = await apiFetch<{
      status: string;
      checks?: { database?: string };
    }>("/ready/", { signal });

    return {
      status: payload.status === "ready" ? "ready" : "unavailable",
      checks: payload.checks as BackendReadiness["checks"],
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 503) {
      return { status: "unavailable", checks: { database: "unavailable" } };
    }
    throw error;
  }
}
