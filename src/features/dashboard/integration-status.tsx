import { CheckCircle2, Loader2, ShieldCheck, XCircle } from "lucide-react";

import { Card, CardBody, CardHeader } from "@/components/ui/card";

type IntegrationStatusProps = {
  ready: "ready" | "unavailable";
  database: "ok" | "unavailable";
  overviewPending: boolean;
};

type Status = "verified" | "pending" | "blocked";

type IntegrationItem = {
  endpoint: string;
  label: string;
  status: Status;
  note: string;
};

export function IntegrationStatus({
  ready,
  database,
  overviewPending,
}: IntegrationStatusProps) {
  const items: IntegrationItem[] = [
    {
      endpoint: "GET /api/v1/ready/",
      label: "Backend readiness",
      status: ready === "ready" && database === "ok" ? "verified" : "blocked",
      note:
        ready === "ready" && database === "ok"
          ? "Backend is reachable and the database check returned ok."
          : "Backend reachability or database check is unavailable.",
    },
    {
      endpoint: "GET /api/v1/admin/dashboard/overview/",
      label: "National dashboard aggregation",
      status: overviewPending ? "pending" : "verified",
      note: overviewPending
        ? "Awaiting the backend administrative dashboard implementation."
        : "Backend overview returned data.",
    },
    {
      endpoint: "GET /api/v1/admin/dispatch/queue/",
      label: "Dispatch queue",
      status: "pending",
      note: "Awaiting backend dispatch aggregation and eligibility rules.",
    },
    {
      endpoint: "GET /api/v1/admin/finance/summary/",
      label: "Finance summary",
      status: "pending",
      note: "Awaiting finance approval/reconciliation contracts.",
    },
    {
      endpoint: "GET /api/v1/admin/audit-logs/",
      label: "Audit log retrieval",
      status: "pending",
      note: "Awaiting authorized audit read/export implementation.",
    },
  ];

  return (
    <Card>
      <CardHeader
        title="Backend integration status"
        description="Authoritative data and pending backend capabilities."
      />
      <CardBody>
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <li key={item.endpoint} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                  item.status === "verified"
                    ? "bg-success-50 text-success-600"
                    : item.status === "pending"
                      ? "bg-accent-50 text-accent-600"
                      : "bg-danger-50 text-danger-600"
                }`}
              >
                {item.status === "verified" && <CheckCircle2 className="h-4 w-4" />}
                {item.status === "pending" && <Loader2 className="h-4 w-4" />}
                {item.status === "blocked" && <XCircle className="h-4 w-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-semibold text-ink">{item.label}</p>
                  <span className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-muted">
                    {item.endpoint}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                  {item.note}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ${
                  item.status === "verified"
                    ? "bg-success-50 text-success-600"
                    : item.status === "pending"
                      ? "bg-accent-50 text-accent-600"
                      : "bg-danger-50 text-danger-600"
                }`}
              >
                {item.status === "verified"
                  ? "Verified"
                  : item.status === "pending"
                    ? "Pending backend"
                    : "Unavailable"}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-brand-50 px-3 py-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
          <p className="text-[11px] leading-relaxed text-brand-800">
            The frontend is not the security boundary. Django enforces every
            permission and resource-scope decision.
          </p>
        </div>
      </CardBody>
    </Card>
  );
}
