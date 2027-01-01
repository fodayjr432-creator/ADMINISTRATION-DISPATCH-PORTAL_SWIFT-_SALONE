import { CheckCircle2, Loader2, ShieldCheck, XCircle } from "lucide-react";

import { Card, CardBody, CardHeader } from "@/components/ui/card";

export type IntegrationState =
  | "verified"
  | "loading"
  | "pending"
  | "unavailable"
  | "signed_out"
  | "forbidden"
  | "rate_limited"
  | "server_error"
  | "error";

type IntegrationStatusProps = {
  ready: "ready" | "unavailable";
  database: "ok" | "unavailable";
  overview: IntegrationState;
  audit: IntegrationState;
  finance: IntegrationState;
};

type IntegrationItem = {
  endpoint: string;
  label: string;
  status: IntegrationState;
  note: string;
};

function stateLabel(status: IntegrationState): string {
  const labels: Record<IntegrationState, string> = {
    verified: "Verified",
    loading: "Checking",
    pending: "Pending backend",
    unavailable: "Unavailable",
    signed_out: "Sign-in required",
    forbidden: "Forbidden",
    rate_limited: "Rate limited",
    server_error: "Server error",
    error: "Request failed",
  };
  return labels[status];
}

function stateClass(status: IntegrationState): string {
  if (status === "verified") return "bg-success-50 text-success-600";
  if (status === "pending" || status === "loading") return "bg-accent-50 text-accent-600";
  if (status === "signed_out" || status === "forbidden") return "bg-danger-50 text-danger-600";
  return "bg-surface-muted text-muted";
}

export function IntegrationStatus({
  ready,
  database,
  overview,
  audit,
  finance,
}: IntegrationStatusProps) {
  const readinessVerified = ready === "ready" && database === "ok";
  const items: IntegrationItem[] = [
    {
      endpoint: "GET /api/v1/ready/",
      label: "Backend readiness",
      status: readinessVerified ? "verified" : "unavailable",
      note: readinessVerified
        ? "Backend is reachable and the database check returned ok."
        : "Backend reachability or the database check is unavailable.",
    },
    {
      endpoint: "GET /api/v1/admin/dashboard/overview/",
      label: "National dashboard aggregation",
      status: overview,
      note: "Current result from the backend overview request.",
    },
    {
      endpoint: "GET /api/v1/admin/audit/activity/",
      label: "Audit activity",
      status: audit,
      note: "Current result from the backend audit activity request.",
    },
    {
      endpoint: "GET /api/v1/admin/finance/summary/",
      label: "Finance summary",
      status: finance,
      note: "Current result from the backend finance summary request.",
    },
    {
      endpoint: "Dispatch queue",
      label: "Dispatch aggregation",
      status: "pending",
      note: "No dispatch queue endpoint is defined in the shared API contract.",
    },
  ];

  return (
    <Card>
      <CardHeader
        title="Backend integration status"
        description="Live results from available backend endpoints; dispatch remains pending because its endpoint is not defined."
      />
      <CardBody>
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <li key={item.endpoint} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${stateClass(item.status)}`}
              >
                {item.status === "verified" && <CheckCircle2 className="h-4 w-4" />}
                {(item.status === "loading" || item.status === "pending") && (
                  <Loader2 className="h-4 w-4" />
                )}
                {!["verified", "loading", "pending"].includes(item.status) && (
                  <XCircle className="h-4 w-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-semibold text-ink">{item.label}</p>
                  <span className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-muted">
                    {item.endpoint}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{item.note}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ${stateClass(item.status)}`}
              >
                {stateLabel(item.status)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-brand-50 px-3 py-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
          <p className="text-[11px] leading-relaxed text-brand-800">
            The frontend is not the security boundary. Django enforces every permission and
            resource-scope decision.
          </p>
        </div>
      </CardBody>
    </Card>
  );
}
