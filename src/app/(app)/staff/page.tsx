"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

import { ApiRequestState } from "@/components/ui/api-request-state";
import { Button } from "@/components/ui/button";
import { DataState } from "@/components/ui/data-state";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/table";
import { useAuth } from "@/features/auth/auth-context";
import { fetchStaff, updateStaff, type StaffAction, type StaffRecord } from "@/features/staff/staff-api";
import { formatDateTime } from "@/lib/utils";

const PAGE_SIZE = 25;

function actionsFor(status: string): StaffAction[] {
  if (status === "pending") return ["approve", "reject"];
  if (status === "approved" || status === "suspended") {
    return ["activate", "suspend", "deactivate"];
  }
  if (status === "active") return ["suspend", "deactivate"];
  return [];
}

export default function StaffPage() {
  const { session, user, identity, signOut } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const staffQuery = useQuery({
    queryKey: ["admin-staff", user?.id, page, PAGE_SIZE],
    enabled: Boolean(session?.access_token && user?.id),
    queryFn: ({ signal }) => {
      if (!session?.access_token) throw new Error("Sign in to view staff.");
      return fetchStaff(session.access_token, page, signal);
    },
  });

  const staffMutation = useMutation({
    mutationFn: ({
      id,
      action,
    }: {
      id: number | string;
      action: StaffAction;
    }) => {
      if (!session?.access_token) throw new Error("Sign in to manage staff.");
      return updateStaff(session.access_token, id, action);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-staff", user?.id] }),
  });

  const canManageStaff = identity?.platform_role === "executive";
  const data = staffQuery.data;
  const pageCount = data ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1;

  const runAction = (record: StaffRecord, action: StaffAction) => {
    if (!window.confirm(`Confirm ${action} for staff account ${record.id}?`)) return;
    staffMutation.mutate({ id: record.id, action });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform staff"
        description="Staff records and account states from the Django administration API. Executive-only account actions are shown only to verified executives."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void staffQuery.refetch()}
            disabled={staffQuery.isFetching}
          >
            Refresh
          </Button>
        }
      />

      {staffQuery.isError && (
        <ApiRequestState
          error={staffQuery.error}
          onRetry={() => void staffQuery.refetch()}
          onSignOut={() => {
            void signOut().finally(() => router.replace("/login"));
          }}
        />
      )}
      {staffMutation.isError && (
        <ApiRequestState
          error={staffMutation.error}
          onRetry={() => {
            if (staffMutation.variables) staffMutation.mutate(staffMutation.variables);
          }}
          onSignOut={() => {
            void signOut().finally(() => router.replace("/login"));
          }}
        />
      )}

      <div className="rounded-xl border border-line bg-surface p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Staff directory
          </p>
          <span className="text-[11px] font-medium text-muted">
            {data?.count ?? 0} records
          </span>
        </div>
        {!staffQuery.isError && (
          <DataTable<StaffRecord>
            columns={[
              { key: "id", header: "Staff ID" },
              { key: "auth_user_id", header: "Auth user ID" },
              { key: "role", header: "Role" },
              { key: "region", header: "Region" },
              {
                key: "is_active",
                header: "Active",
                cell: (row) => (row.is_active ? "Yes" : "No"),
              },
              { key: "account_status", header: "Account status" },
              {
                key: "approved_by",
                header: "Approved by",
                cell: (row) => row.approved_by ?? "—",
              },
              {
                key: "created_at",
                header: "Created",
                cell: (row) => formatDateTime(row.created_at),
              },
              ...(canManageStaff
                ? [{
                    key: "actions",
                    header: "Actions",
                    cell: (row: StaffRecord) => (
                      <div className="flex flex-wrap gap-1">
                        {actionsFor(row.account_status).map((action) => (
                          <Button
                            key={action}
                            variant={action === "reject" || action === "deactivate" ? "danger" : "secondary"}
                            size="sm"
                            disabled={staffMutation.isPending}
                            onClick={() => runAction(row, action)}
                          >
                            {action}
                          </Button>
                        ))}
                        {actionsFor(row.account_status).length === 0 && "—"}
                      </div>
                    ),
                  }]
                : []),
            ]}
            data={data?.results ?? []}
            loading={staffQuery.isPending || staffQuery.isFetching}
            emptyMessage="The backend returned no staff records."
          />
        )}
        {data && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-muted">Page {page} of {pageCount}</p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={!data.previous || staffQuery.isFetching}
                aria-label="Previous staff page"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage((current) => current + 1)}
                disabled={!data.next || staffQuery.isFetching}
                aria-label="Next staff page"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {!canManageStaff && (
        <DataState
          variant="pending"
          title="Account actions are restricted"
          description="Only backend-verified executives can approve, reject, activate, suspend or deactivate platform staff."
        />
      )}
    </div>
  );
}
