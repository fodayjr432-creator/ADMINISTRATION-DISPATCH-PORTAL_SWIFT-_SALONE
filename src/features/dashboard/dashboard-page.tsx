"use client";

import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  Car,
  ClipboardList,
  RefreshCw,
  Route,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DataState } from "@/components/ui/data-state";
import { PageHeader } from "@/components/ui/page-header";
import { useAuth } from "@/features/auth/auth-context";
import { CoverageMap } from "@/features/dashboard/coverage-map";
import { fetchBackendReadiness } from "@/features/dashboard/backend-readiness";
import {
  fetchAuditActivity,
  fetchDashboardOverview,
  fetchFinanceSummary,
} from "@/features/dashboard/dashboard-api";
import {
  IntegrationStatus,
  type IntegrationState,
} from "@/features/dashboard/integration-status";
import { MetricCard } from "@/features/dashboard/metric-card";
import { ApiError } from "@/lib/api/client";
import { classifyApiError } from "@/lib/api/errors";
import { formatDateTime } from "@/lib/utils";

function RequestError({
  error,
  onSignOut,
}: {
  error: unknown;
  onSignOut: () => void;
}) {
  const category = classifyApiError(error);
  const details = {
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
      description: error instanceof ApiError ? error.message : "Wait before retrying this request.",
    },
    server_error: {
      variant: "error" as const,
      title: "Backend error",
      description: "The service returned a server error. No unverified data is displayed.",
    },
    request_error: {
      variant: "error" as const,
      title: "Request failed",
      description: error instanceof Error ? error.message : "The backend rejected the request.",
    },
    network_error: {
      variant: "error" as const,
      title: "Service unavailable",
      description: "The backend could not be reached. No unverified data is displayed.",
    },
  }[category];

  return (
    <DataState
      variant={details.variant}
      title={details.title}
      description={details.description}
      action={
        category === "signed_out" ? (
          <Button variant="secondary" size="sm" onClick={onSignOut}>
            Sign out
          </Button>
        ) : undefined
      }
    />
  );
}

function overviewState(reason: string | undefined, isLoading: boolean): IntegrationState {
  if (isLoading) return "loading";
  switch (reason) {
    case "ok": return "verified";
    case "unavailable": return "unavailable";
    case "signed_out": return "signed_out";
    case "forbidden": return "forbidden";
    case "rate_limited": return "rate_limited";
    case "server_error": return "server_error";
    case "invalid_response": return "error";
    case "error": return "error";
    default: return "unavailable";
  }
}

function queryState(isLoading: boolean, error: unknown, hasData: boolean): IntegrationState {
  if (isLoading) return "loading";
  if (error) {
    const category = classifyApiError(error);
    if (category === "signed_out" || category === "forbidden" ||
      category === "rate_limited" || category === "server_error") {
      return category;
    }
    return category === "network_error" ? "unavailable" : "error";
  }
  return hasData ? "verified" : "unavailable";
}

export function DashboardPage() {
  const { session, user, loading, signOut } = useAuth();
  const router = useRouter();

  const overviewQuery = useQuery({
    queryKey: ["dashboard-overview", user?.id ?? "anonymous"],
    queryFn: ({ signal }) => {
      if (!session?.access_token) {
        throw new ApiError({
          status: 401,
          code: "UNAUTHENTICATED",
          message: "Sign in to load the dashboard.",
        });
      }
      return fetchDashboardOverview(session.access_token, signal);
    },
    enabled: Boolean(session?.access_token) && !loading,
    staleTime: 0,
    refetchOnMount: "always",
    retry: false,
  });

  const auditQuery = useQuery({
    queryKey: ["audit-activity", user?.id ?? "anonymous"],
    queryFn: ({ signal }) => {
      if (!session?.access_token) {
        throw new ApiError({
          status: 401,
          code: "UNAUTHENTICATED",
          message: "Sign in to load audit activity.",
        });
      }
      return fetchAuditActivity(session.access_token, signal);
    },
    enabled: Boolean(session?.access_token) && !loading,
    staleTime: 0,
    refetchOnMount: "always",
    retry: false,
  });

  const financeQuery = useQuery({
    queryKey: ["finance-summary", user?.id ?? "anonymous"],
    queryFn: ({ signal }) => {
      if (!session?.access_token) {
        throw new ApiError({
          status: 401,
          code: "UNAUTHENTICATED",
          message: "Sign in to verify the finance endpoint.",
        });
      }
      return fetchFinanceSummary(session.access_token, signal);
    },
    enabled: Boolean(session?.access_token) && !loading,
    staleTime: 0,
    refetchOnMount: "always",
    retry: false,
  });

  const readinessQuery = useQuery({
    queryKey: ["backend-readiness"],
    queryFn: ({ signal }) => fetchBackendReadiness(signal),
    enabled: !loading,
    retry: false,
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-9 w-72 animate-pulse rounded bg-line/70" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-xl border border-line bg-surface"
            />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-xl border border-line bg-surface" />
      </div>
    );
  }

  const metrics = overviewQuery.data?.data?.metrics;
  const hasOverview = overviewQuery.data?.reason === "ok" && metrics !== undefined;
  const overviewReason = overviewQuery.data?.reason;

  return (
    <div className="space-y-6">
      <PageHeader
        title="National Operations Overview"
        description="Authoritative operational indicators for Swift Salone. Metrics appear only when the backend returns verified data; pending states are shown instead of estimated figures."
        actions={
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 items-center rounded-md border border-line bg-white px-3 text-xs font-medium text-muted">
              Sierra Leone
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                void overviewQuery.refetch();
                void readinessQuery.refetch();
                void auditQuery.refetch();
                void financeQuery.refetch();
              }}
              disabled={
                overviewQuery.isFetching ||
                readinessQuery.isFetching ||
                auditQuery.isFetching ||
                financeQuery.isFetching
              }
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  overviewQuery.isFetching || readinessQuery.isFetching
                    ? "animate-spin"
                    : ""
                }`}
              />
              Refresh
            </Button>
          </div>
        }
      />

      {readinessQuery.isError && (
        <RequestError
          error={readinessQuery.error}
          onSignOut={() => {
            void signOut().finally(() => router.replace("/login"));
          }}
        />
      )}
      {overviewQuery.isError && (
        <RequestError
          error={overviewQuery.error}
          onSignOut={() => {
            void signOut().finally(() => router.replace("/login"));
          }}
        />
      )}
      {overviewReason === "signed_out" && (
        <RequestError
          error={new ApiError({ status: 401, code: "UNAUTHENTICATED", message: "Session expired." })}
          onSignOut={() => {
            void signOut().finally(() => router.replace("/login"));
          }}
        />
      )}
      {overviewReason === "forbidden" && (
        <RequestError
          error={new ApiError({ status: 403, code: "FORBIDDEN", message: "Forbidden." })}
          onSignOut={() => {
            void signOut().finally(() => router.replace("/login"));
          }}
        />
      )}
      {overviewReason === "rate_limited" && (
        <RequestError
          error={new ApiError({ status: 429, code: "RATE_LIMITED", message: "Wait before retrying." })}
          onSignOut={() => {
            void signOut().finally(() => router.replace("/login"));
          }}
        />
      )}
      {(overviewReason === "server_error" || overviewReason === "error") && (
        <RequestError
          error={new ApiError({
            status: overviewReason === "server_error" ? 500 : 0,
            code: overviewReason.toUpperCase(),
            message: "The overview request did not return usable data.",
          })}
          onSignOut={() => {
            void signOut().finally(() => router.replace("/login"));
          }}
        />
      )}
      {overviewReason === "invalid_response" && (
        <DataState
          variant="error"
          title="Unexpected dashboard response"
          description="The response did not match the shared dashboard contract. No operational figures are displayed."
        />
      )}
      {overviewReason === "unavailable" && (
        <DataState
          variant="error"
          title="Dashboard endpoint unavailable"
          description="The backend does not currently return a usable dashboard response. No operational figures are displayed."
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total bookings"
          hint="National booking volume"
          value={hasOverview ? String(metrics.bookings.total) : "—"}
          status={hasOverview ? "ready" : "pending"}
          icon={ClipboardList}
        />
        <MetricCard
          label="Active trips"
          hint="Trips currently in progress"
          value={hasOverview ? String(metrics.trips.by_status.in_progress ?? 0) : "—"}
          status={hasOverview ? "ready" : "pending"}
          icon={Route}
        />
        <MetricCard
          label="Total drivers"
          hint="Total driver records reported by the backend"
          value={hasOverview ? String(metrics.drivers) : "—"}
          status={hasOverview ? "ready" : "pending"}
          icon={Users}
        />
        <MetricCard
          label="Total vehicles"
          hint="Total vehicle records reported by the backend"
          value={hasOverview ? String(metrics.vehicles) : "—"}
          status={hasOverview ? "ready" : "pending"}
          icon={Car}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <CoverageMap />
        </div>

        <Card>
          <CardHeader
            title="Dispatch indicators"
            description="Dispatch aggregation is pending a backend endpoint."
          />
          <CardBody>
            <div className="flex items-start gap-2 rounded-lg bg-accent-50 px-3 py-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" />
              <p className="text-[11px] leading-relaxed text-accent-600">
                No dispatch queue endpoint is defined in the shared API contract. No operational
                dispatch figures are shown.
              </p>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Recent operational activity"
          description="Recent backend-authorised events visible to this role."
          action={
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-muted">
              <ShieldAlert className="h-3.5 w-3.5" />
              Role-filtered
            </span>
          }
        />
        <CardBody>
          {auditQuery.isPending ? (
            <DataState
              variant="loading"
              title="Loading authoritative activity"
              description="Retrieving audited operational events from the backend."
            />
          ) : auditQuery.isError ? (
            <RequestError
              error={auditQuery.error}
              onSignOut={() => {
                void signOut().finally(() => router.replace("/login"));
              }}
            />
          ) : auditQuery.data.results.length > 0 ? (
            <div className="divide-y divide-line">
              {auditQuery.data.results.map((entry) => (
                <div key={entry.id} className="flex items-start justify-between gap-4 py-3">
                  <div>
                    <p className="text-xs font-semibold text-ink">{entry.action}</p>
                    <p className="mt-1 text-[11px] text-muted">
                      {entry.target_type}
                      {entry.target_id ? ` · ${entry.target_id}` : ""}
                      {entry.reason ? ` · ${entry.reason}` : ""}
                    </p>
                  </div>
                  {entry.created_at && (
                    <time className="shrink-0 text-[11px] text-muted">
                      {formatDateTime(entry.created_at)}
                    </time>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <DataState
              variant="empty"
              title="No audited activity"
              description="The backend returned no audit activity entries."
            />
          )}
        </CardBody>
      </Card>

      <IntegrationStatus
        ready={readinessQuery.data?.status ?? "unavailable"}
        database={readinessQuery.data?.checks?.database ?? "unavailable"}
        overview={overviewState(overviewReason, overviewQuery.isPending)}
        audit={queryState(auditQuery.isPending, auditQuery.error, Boolean(auditQuery.data))}
        finance={queryState(financeQuery.isPending, financeQuery.error, Boolean(financeQuery.data))}
      />
    </div>
  );
}
