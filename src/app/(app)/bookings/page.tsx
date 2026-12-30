"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/table";
import { DataState } from "@/components/ui/data-state";
import { useAuth } from "@/features/auth/auth-context";
import { useBookingsList } from "@/features/bookings/bookings-api";
import { ApiError } from "@/lib/api/client";
import type { Booking } from "@/types/bookings";

export default function BookingsPage() {
  const { session, loading } = useAuth();
  const [filters, setFilters] = useState<{ status?: string; search?: string }>({});
  const [data, setData] = useState<{ count: number; results: Booking[] } | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState(false);

  const { fetchBookings, error } = useBookingsList(session?.access_token ?? null, {
    status: filters.status,
    search: filters.search,
    page: 1,
    page_size: 25,
  });

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (!session?.access_token) return;
      setIsFetching(true);
      setFetchError(null);

      try {
        const result = await fetchBookings();
        if (active) {
          setData({ count: result.count, results: result.results });
        }
      } catch (err) {
        if (active) {
          setFetchError(
            err instanceof ApiError ? err.message : "Unable to load bookings.",
          );
          setData(null);
        }
      } finally {
        if (active) setIsFetching(false);
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [session?.access_token, filters.status, filters.search, fetchBookings]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <span className="text-sm text-muted">Loading workspace…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings"
        description="National booking directory connected to the existing Django booking endpoint. Role and regional scope are enforced by the backend."
        actions={
          <div className="flex items-center gap-2">
            <select
              defaultValue={filters.status ?? ""}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  status: event.target.value || undefined,
                }))
              }
              className="h-10 rounded-md border border-line bg-white px-3 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="offered">Offered</option>
              <option value="accepted">Accepted</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <input
              defaultValue={filters.search ?? ""}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  search: event.target.value || undefined,
                }))
              }
              placeholder="Search booking reference…"
              className="h-10 w-64 rounded-md border border-line bg-white px-3 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </div>
        }
      />

      {fetchError && (
        <DataState
          variant="error"
          title="Bookings unavailable"
          description={fetchError}
        />
      )}

      {error && !fetchError && (
        <DataState
          variant="error"
          title="Bookings unavailable"
          description={error.message}
        />
      )}

      <div className="rounded-xl border border-line bg-surface p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Bookings directory
          </p>
          <span className="text-[11px] font-medium text-muted">
            {data?.count ?? 0} records
          </span>
        </div>
        <DataTable
          columns={[
            {
              key: "booking_reference",
              header: "Reference",
              cell: (row) => <span className="font-mono text-xs">{row.booking_reference}</span>,
            },
            {
              key: "customer",
              header: "Customer",
              cell: (row) =>
                row.customer ? (
                  <span>
                    {row.customer.full_name}
                    {row.customer.phone && (
                      <span className="ml-1 text-[10px] text-muted">
                        ({row.customer.phone})
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="text-muted">—</span>
                ),
            },
            {
              key: "service_type",
              header: "Service type",
              cell: (row) => row.service_type,
            },
            {
              key: "status",
              header: "Status",
              cell: (row) => (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
                    row.status === "completed" && "bg-success-50 text-success-600",
                    row.status === "cancelled" && "bg-danger-50 text-danger-600",
                    row.status === "active" && "bg-brand-50 text-brand-700",
                    !["completed", "cancelled", "active"].includes(row.status) &&
                      "bg-surface-muted text-muted",
                  )}
                >
                  {row.status}
                </span>
              ),
            },
            {
              key: "created_at",
              header: "Created",
              cell: (row) => row.created_at,
            },
          ]}
          data={data?.results ?? []}
          loading={isFetching}
          emptyMessage="No bookings found for the current filters and scope."
        />
      </div>

      {data && data.results.length === 0 && !fetchError && !error && (
        <p className="text-[11px] text-muted">
          No bookings match the current scope and filters.
        </p>
      )}
    </div>
  );
}
