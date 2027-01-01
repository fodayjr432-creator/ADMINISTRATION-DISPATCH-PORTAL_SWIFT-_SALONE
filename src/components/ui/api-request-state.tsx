"use client";

import { Button } from "@/components/ui/button";
import { DataState } from "@/components/ui/data-state";
import { ApiError } from "@/lib/api/client";
import { classifyApiError } from "@/lib/api/errors";

export function ApiRequestState({
  error,
  onRetry,
  onSignOut,
}: {
  error: unknown;
  onRetry?: () => void;
  onSignOut?: () => void;
}) {
  const category = classifyApiError(error);
  const states = {
    signed_out: {
      variant: "error" as const,
      title: "Sign-in required",
      description: "Your session has expired. Sign in again to continue.",
    },
    forbidden: {
      variant: "forbidden" as const,
      title: "Not authorised",
      description: "Your backend-verified role cannot access this data.",
    },
    rate_limited: {
      variant: "pending" as const,
      title: "Request rate limited",
      description:
        error instanceof ApiError
          ? error.message
          : "Wait before retrying this request.",
    },
    server_error: {
      variant: "error" as const,
      title: "Backend error",
      description: "The service returned a server error. Please try again later.",
    },
    request_error: {
      variant: "error" as const,
      title: "Request failed",
      description:
        error instanceof Error ? error.message : "The backend rejected the request.",
    },
    network_error: {
      variant: "error" as const,
      title: "Service unavailable",
      description: "The backend could not be reached. Please check the connection.",
    },
  }[category];

  return (
    <DataState
      variant={states.variant}
      title={states.title}
      description={states.description}
      action={
        category === "signed_out" && onSignOut ? (
          <Button variant="secondary" size="sm" onClick={onSignOut}>
            Sign out
          </Button>
        ) : onRetry && category !== "forbidden" && category !== "signed_out" ? (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Retry
          </Button>
        ) : undefined
      }
    />
  );
}
