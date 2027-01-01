"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { ApiRequestState } from "@/components/ui/api-request-state";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/table";
import { useAuth } from "@/features/auth/auth-context";
import { fetchAuditActivity, type AuditActivity } from "@/features/dashboard/dashboard-api";
import { formatDateTime } from "@/lib/utils";

const PAGE_SIZE = 25;

function stateText(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return JSON.stringify(value) ?? "—";
}

export default function AuditPage() {
  const { session, user, signOut } = useAuth();
  const router = useRouter();
  const [page, setPage] = useState(1);

  const auditQuery = useQuery({
    queryKey: ["admin-audit", user?.id, page, PAGE_SIZE],
    enabled: Boolean(session?.access_token && user?.id),
    queryFn: ({ signal }) => {
      if (!session?.access_token) throw new Error("Sign in to view audit activity.");
      return fetchAuditActivity(session.access_token, signal, page, PAGE_SIZE);
    },
  });

  const data = auditQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit logs"
        description="Read-only audit activity returned by the backend. Access is limited to backend-authorized executives."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void auditQuery.refetch()}
            disabled={auditQuery.isFetching}
          >
            Refresh
          </Button>
        }
      />

      {auditQuery.isError && (
        <ApiRequestState
          error={auditQuery.error}
          onRetry={() => void auditQuery.refetch()}
          onSignOut={() => {
            void signOut().finally(() => router.replace("/login"));
          }}
        />
      )}

      {!auditQuery.isError && (
        <div className="rounded-xl border border-line bg-surface p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
              Activity
            </p>
            <span className="text-[11px] font-medium text-muted">
              {data?.count ?? 0} records
            </span>
          </div>
          <DataTable<AuditActivity>
            columns={[
              { key: "action", header: "Action" },
              { key: "actor_id", header: "Actor ID" },
              { key: "target_type", header: "Target" },
              { key: "target_id", header: "Target ID" },
              {
                key: "previous_state",
                header: "Previous state",
                cell: (row) => stateText(row.previous_state),
              },
              {
                key: "new_state",
                header: "New state",
                cell: (row) => stateText(row.new_state),
              },
              { key: "reason", header: "Reason" },
              {
                key: "created_at",
                header: "Recorded",
                cell: (row) => formatDateTime(row.created_at),
              },
            ]}
            data={data?.results ?? []}
            loading={auditQuery.isPending || auditQuery.isFetching}
            emptyMessage="The backend returned no audit activity."
          />
          {data && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs text-muted">Page {page}</p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={!data.previous || auditQuery.isFetching}
                  aria-label="Previous audit page"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage((current) => current + 1)}
                  disabled={!data.next || auditQuery.isFetching}
                  aria-label="Next audit page"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
