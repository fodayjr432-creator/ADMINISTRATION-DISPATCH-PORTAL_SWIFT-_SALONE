"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

import { DataState } from "@/components/ui/data-state";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-context";
import { fetchBookings } from "@/features/bookings/bookings-api";
import { ApiError } from "@/lib/api/client";
import { formatDateTime } from "@/lib/utils";
import type { Booking } from "@/types/bookings";

const BOOKING_STATUSES = [
  "requested",
  "quoted",
  "assigned",
  "accepted",
  "arriving",
  "in_progress",
  "completed",
  "cancelled",
  "failed",
] as const;

const PAGE_SIZE = 25;

function getErrorState(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return {
        variant: "error" as const,
        title: "Sign-in required",
        description: "Your session is no longer authorized. Sign in again to continue.",
      };
    }
    if (error.status === 403) {
      return {
        variant: "forbidden" as const,
        title: "Not authorised",
        description: error.message,
      };
    }
    if (error.status === 429) {
      return {
        variant: "pending" as const,
        title: "Please wait before retrying",
        description: error.message,
      };
    }
    if (error.status >= 500) {
      return {
        variant: "error" as const,
        title: "Backend error",
        description: "The bookings service is temporarily unavailable.",
      };
    }
    return {
      variant: "error" as const,
      title: "Bookings unavailable",
      description: error.message,
    };
  }
  return {
    variant: "error" as const,
    title: "Bookings unavailable",
    description: error instanceof Error ? error.message : "Unable to load bookings.",
  };
}

export default function BookingsPage() {
  const { session, user, loading } = useAuth();
  const [status, setStatus] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const bookingsQuery = useQuery({
    queryKey: [
      "admin-bookings",
      user?.id,
      status,
      serviceType,
      debouncedSearch,
      page,
      PAGE_SIZE,
    ],
    enabled: Boolean(session?.access_token && user?.id),
    queryFn: ({ signal }) => {
      if (!session?.access_token) {
        throw new ApiError({
          status: 401,
          code: "UNAUTHENTICATED",
          message: "Sign in to view bookings.",
        });
      }
      return fetchBookings(session.access_token, {
        status,
        serviceType,
        search: debouncedSearch,
        page,
        pageSize: PAGE_SIZE,
      }, signal);
    },
  });

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <span className="text-sm text-muted">Loading workspace…</span>
      </div>
    );
  }

  const data = bookingsQuery.data;
  const errorState = bookingsQuery.error
    ? getErrorState(bookingsQuery.error)
    : null;
  const pageCount = data ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings"
        description="Bookings available to your account under the backend's role and regional access rules."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="booking-status">Filter by status</label>
            <select
              id="booking-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="h-10 rounded-md border border-line bg-white px-3 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            >
              <option value="">All statuses</option>
              {BOOKING_STATUSES.map((bookingStatus) => (
                <option key={bookingStatus} value={bookingStatus}>
                  {bookingStatus.replaceAll("_", " ")}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="booking-service-type">Service type</label>
            <input
              id="booking-service-type"
              value={serviceType}
              onChange={(event) => {
                setServiceType(event.target.value);
                setPage(1);
              }}
              placeholder="Service type"
              className="h-10 w-36 rounded-md border border-line bg-white px-3 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
            <label className="sr-only" htmlFor="booking-search">Search booking reference</label>
            <input
              id="booking-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search reference…"
              className="h-10 w-52 rounded-md border border-line bg-white px-3 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </div>
        }
      />

      {errorState && (
        <DataState
          variant={errorState.variant}
          title={errorState.title}
          description={errorState.description}
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void bookingsQuery.refetch()}
              disabled={bookingsQuery.isFetching}
            >
              Retry
            </Button>
          }
        />
      )}

      <div className="rounded-xl border border-line bg-surface p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Bookings directory
          </p>
          <span className="text-[11px] font-medium text-muted">
            {data?.count ?? 0} records
          </span>
        </div>
        <DataTable<Booking>
          columns={[
            {
              key: "booking_reference",
              header: "Reference",
              cell: (row) => <span className="font-mono text-xs">{row.booking_reference}</span>,
            },
            {
              key: "customer",
              header: "Customer",
              cell: (row) => (
                <span>
                  {row.customer.full_name}
                  {row.customer.phone && (
                    <span className="ml-1 text-[10px] text-muted">
                      ({row.customer.phone})
                    </span>
                  )}
                </span>
              ),
            },
            {
              key: "service_type",
              header: "Service type",
            },
            {
              key: "status",
              header: "Status",
              cell: (row) => (
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-medium text-ink">
                  {row.status.replaceAll("_", " ")}
                </span>
              ),
            },
            {
              key: "scheduled_for",
              header: "Scheduled",
              cell: (row) => formatDateTime(row.scheduled_for),
            },
            {
              key: "created_at",
              header: "Created",
              cell: (row) => formatDateTime(row.created_at),
            },
          ]}
          data={data?.results ?? []}
          loading={bookingsQuery.isPending || bookingsQuery.isFetching}
          emptyMessage="No bookings found for the current filters and scope."
        />
        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-muted">
            Page {page} of {pageCount}
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1 || bookingsQuery.isFetching}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
              disabled={page >= pageCount || bookingsQuery.isFetching}
              aria-label="Next page"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
