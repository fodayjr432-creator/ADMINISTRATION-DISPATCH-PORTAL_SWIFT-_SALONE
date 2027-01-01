"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { ApiRequestState } from "@/components/ui/api-request-state";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/table";
import { useAuth } from "@/features/auth/auth-context";
import {
  fetchFinanceSummary,
  type FinanceSummary,
} from "@/features/dashboard/dashboard-api";
import {
  fetchRefunds,
  updateRefund,
  type RefundAction,
  type RefundRecord,
} from "@/features/finance/finance-api";
import { formatDateTime } from "@/lib/utils";

const PAGE_SIZE = 25;

function createIdempotencyKey(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function SummaryCard({ label, value }: { label: string; value: number | string | undefined }) {
  return (
    <Card>
      <CardBody>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
        <p className="mt-2 text-2xl font-semibold text-ink">{value ?? "—"}</p>
      </CardBody>
    </Card>
  );
}

export default function FinancePage() {
  const { session, user, identity, signOut } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const idempotencyKeys = useRef(new Map<string, string>());

  const summaryQuery = useQuery({
    queryKey: ["finance-summary", user?.id],
    enabled: Boolean(session?.access_token && user?.id),
    queryFn: ({ signal }) => {
      if (!session?.access_token) throw new Error("Sign in to view finance summary.");
      return fetchFinanceSummary(session.access_token, signal);
    },
  });

  const refundsQuery = useQuery({
    queryKey: ["admin-refunds", user?.id, page, PAGE_SIZE],
    enabled: Boolean(session?.access_token && user?.id),
    queryFn: ({ signal }) => {
      if (!session?.access_token) throw new Error("Sign in to view refunds.");
      return fetchRefunds(session.access_token, page, signal);
    },
  });

  const refundMutation = useMutation({
    mutationFn: ({
      id,
      action,
      idempotencyKey,
    }: {
      id: number | string;
      action: RefundAction;
      idempotencyKey: string;
    }) => {
      if (!session?.access_token) throw new Error("Sign in to process refunds.");
      return updateRefund(session.access_token, id, action, idempotencyKey);
    },
    onSuccess: async (_result, variables) => {
      idempotencyKeys.current.delete(`${variables.id}:${variables.action}`);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-refunds", user?.id] }),
        queryClient.invalidateQueries({ queryKey: ["finance-summary", user?.id] }),
      ]);
    },
  });

  const summary: FinanceSummary | undefined = summaryQuery.data;
  const refunds = refundsQuery.data;
  const canProcessRefunds =
    identity?.platform_role === "executive" || identity?.platform_role === "finance";

  const runRefundAction = (refund: RefundRecord, action: RefundAction) => {
    if (!window.confirm(`${action === "approve" ? "Approve" : "Reject"} refund ${refund.id}?`)) {
      return;
    }
    const key = `${refund.id}:${action}`;
    let idempotencyKey = idempotencyKeys.current.get(key);
    if (!idempotencyKey) {
      idempotencyKey = createIdempotencyKey();
      idempotencyKeys.current.set(key, idempotencyKey);
    }
    refundMutation.mutate({ id: refund.id, action, idempotencyKey });
  };

  const handleSignOut = () => {
    void signOut().finally(() => router.replace("/login"));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance"
        description="Payment and refund summary from the backend finance endpoints. No amounts or counts are estimated in the frontend."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void summaryQuery.refetch();
              void refundsQuery.refetch();
            }}
            disabled={summaryQuery.isFetching || refundsQuery.isFetching}
          >
            Refresh
          </Button>
        }
      />

      {summaryQuery.isError && (
        <ApiRequestState
          error={summaryQuery.error}
          onRetry={() => void summaryQuery.refetch()}
          onSignOut={handleSignOut}
        />
      )}
      {refundsQuery.isError && (
        <ApiRequestState
          error={refundsQuery.error}
          onRetry={() => void refundsQuery.refetch()}
          onSignOut={handleSignOut}
        />
      )}
      {refundMutation.isError && (
        <ApiRequestState
          error={refundMutation.error}
          onRetry={() => {
            if (refundMutation.variables) refundMutation.mutate(refundMutation.variables);
          }}
          onSignOut={handleSignOut}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Total payments" value={summary?.total_payments} />
        <SummaryCard label="Pending payments" value={summary?.pending_payments} />
        <SummaryCard label="Verified payments" value={summary?.verified_payments} />
        <SummaryCard label="Failed payments" value={summary?.failed_payments} />
        <SummaryCard label="Total refunds" value={summary?.total_refunds} />
        <SummaryCard label="Pending refunds" value={summary?.pending_refunds} />
        <SummaryCard label="Completed refunds" value={summary?.completed_refunds} />
        <SummaryCard label="Refund amount total" value={summary?.refund_amount_total} />
      </div>

      <div className="rounded-xl border border-line bg-surface p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Refund requests
          </p>
          <span className="text-[11px] font-medium text-muted">
            {refunds?.count ?? 0} records
          </span>
        </div>
        {!refundsQuery.isError && (
          <DataTable<RefundRecord>
            columns={[
              { key: "id", header: "Refund ID" },
              { key: "payment", header: "Payment ID" },
              { key: "amount", header: "Amount" },
              { key: "reason", header: "Reason" },
              { key: "status", header: "Status" },
              {
                key: "processed_at",
                header: "Processed",
                cell: (row) => formatDateTime(row.processed_at),
              },
              {
                key: "created_at",
                header: "Created",
                cell: (row) => formatDateTime(row.created_at),
              },
              ...(canProcessRefunds
                ? [{
                    key: "actions",
                    header: "Actions",
                    cell: (row: RefundRecord) => (
                      row.status === "requested" ? (
                        <div className="flex gap-1">
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={refundMutation.isPending}
                            onClick={() => runRefundAction(row, "approve")}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={refundMutation.isPending}
                            onClick={() => runRefundAction(row, "reject")}
                          >
                            Reject
                          </Button>
                        </div>
                      ) : "—"
                    ),
                  }]
                : []),
            ]}
            data={refunds?.results ?? []}
            loading={refundsQuery.isPending || refundsQuery.isFetching}
            emptyMessage="The backend returned no refund requests."
          />
        )}
        {refunds && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-muted">Page {page}</p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={!refunds.previous || refundsQuery.isFetching}
                aria-label="Previous refunds page"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage((current) => current + 1)}
                disabled={!refunds.next || refundsQuery.isFetching}
                aria-label="Next refunds page"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {!canProcessRefunds && (
        <p className="text-xs text-muted">
          Refund approval and rejection controls are available only to backend-verified executive and finance roles.
        </p>
      )}
    </div>
  );
}
