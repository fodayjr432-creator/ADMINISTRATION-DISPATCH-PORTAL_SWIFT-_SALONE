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

import { CoverageMap } from "@/features/dashboard/coverage-map";
import { IntegrationStatus } from "@/features/dashboard/integration-status";
import { MetricCard } from "@/features/dashboard/metric-card";
import { DataState } from "@/components/ui/data-state";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-context";
import {
  fetchDashboardOverview,
} from "@/features/dashboard/dashboard-api";
import { fetchBackendReadiness } from "@/features/dashboard/backend-readiness";

export function DashboardPage() {
  const { session, loading } = useAuth();

  const overviewQuery = useQuery({
    queryKey: ["dashboard-overview", session?.user?.id ?? "anonymous"],
    queryFn: ({ signal }) =>
      fetchDashboardOverview(session!.access_token, signal),
    enabled: Boolean(session?.access_token) && !loading,
    retry: (failureCount, error) => {
      const status = (error as { status?: number } | undefined)?.status;
      return failureCount < 1 && (!status || status >= 500);
    },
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
              }}
              disabled={overviewQuery.isFetching || readinessQuery.isFetching}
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
        <DataState
          variant="error"
          title="Backend readiness check failed"
          description="The API could not be reached or did not return a healthy response. The portal remains available, but operational metrics cannot be verified."
        />
      )}

      {overviewQuery.data?.reason === "forbidden" && (
        <DataState
          variant="forbidden"
          title="Dashboard access is not permitted"
          description="Your account does not currently carry the permission required for the national operations overview."
        />
      )}

      {overviewQuery.data?.reason === "error" && (
        <DataState
          variant="error"
          title="Operational overview could not be loaded"
          description="The backend returned an unexpected response. No operational figures are displayed. Check the integration status below or contact platform support."
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total bookings"
          hint="National booking volume"
          value="—"
          status="pending"
          icon={ClipboardList}
        />
        <MetricCard
          label="Active trips"
          hint="Trips currently in progress"
          value="—"
          status="pending"
          icon={Route}
        />
        <MetricCard
          label="Active drivers"
          hint="Drivers available for assignment"
          value="—"
          status="pending"
          icon={Users}
        />
        <MetricCard
          label="Active vehicles"
          hint="Vehicles available for operations"
          value="—"
          status="pending"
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
            description="Operational queues and escalation counts."
          />
          <CardBody>
            <div className="space-y-3">
              {[
                "Unassigned bookings",
                "Delayed assignments",
                "Open escalations",
                "Regional coverage gaps",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface-muted px-3 py-2.5"
                >
                  <span className="text-xs text-muted">{item}</span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-accent-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
                    Pending
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-accent-50 px-3 py-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" />
              <p className="text-[11px] leading-relaxed text-accent-600">
                Administrative dispatch aggregation is not yet exposed by the
                backend. Values will appear here after the integration contract
                is implemented.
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
          <DataState
            variant="pending"
            title="No authoritative activity feed available"
            description="The backend administrative activity endpoint is not implemented. This panel will list audited operational events once the endpoint and role-based filtering are available."
          />
        </CardBody>
      </Card>

      <IntegrationStatus
        ready={readinessQuery.data?.status ?? "unavailable"}
        database={readinessQuery.data?.checks?.database ?? "unavailable"}
        overviewPending={!overviewQuery.data?.data}
      />
    </div>
  );
}
