export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;

  constructor(params: {
    status: number;
    code: string;
    message: string;
    details?: unknown;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.status = params.status;
    this.code = params.code;
    this.details = params.details;
  }
}

function extractError(payload: unknown, status: number, fallbackMessage: string) {
  if (payload && typeof payload === "object" && "detail" in payload) {
    const detail = (payload as { detail?: unknown }).detail;
    if (typeof detail === "string") {
      let code = `HTTP_${status}`;
      const error = (payload as { error?: unknown }).error;
      if (
        error &&
        typeof error === "object" &&
        typeof (error as Record<string, unknown>).code === "string"
      ) {
        code = (error as Record<string, unknown>).code as string;
      }
      return { code, message: detail, details: payload };
    }
  }

  if (payload && typeof payload === "object" && "error" in payload) {
    const error = (payload as { error?: unknown }).error;
    if (error && typeof error === "object") {
      const record = error as Record<string, unknown>;
      return {
        code: typeof record.code === "string" ? record.code : `HTTP_${status}`,
        message:
          typeof record.message === "string"
            ? record.message
            : fallbackMessage,
        details: record.details ?? null,
      };
    }
  }

  return {
    code: `HTTP_${status}`,
    message: fallbackMessage,
    details: payload ?? null,
  };
}

export async function apiFetch<T>(
  path: string,
  options: {
    token?: string;
    method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
    body?: unknown;
    signal?: AbortSignal;
    idempotencyKey?: string;
  } = {},
): Promise<T> {
  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";
  const headers = new Headers({
    Accept: "application/json",
  });

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (options.token) {
    headers.set("Authorization", "Bearer " + options.token);
  }
  if (options.idempotencyKey) {
    headers.set("Idempotency-Key", options.idempotencyKey);
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
    cache: "no-store",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const error = extractError(
      payload,
      response.status,
      `Request failed with status ${response.status}.`,
    );
    throw new ApiError({
      status: response.status,
      code: error.code,
      message: error.message,
      details: error.details,
    });
  }

  return payload as T;
}
