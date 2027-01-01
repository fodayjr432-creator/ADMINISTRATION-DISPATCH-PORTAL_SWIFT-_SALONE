import { apiFetch } from "@/lib/api/client";

import type { Booking } from "@/types/bookings";

export type BookingsQueryFilters = {
  status: string;
  serviceType: string;
  search: string;
  page: number;
  pageSize: number;
};

export type BookingsListResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Booking[];
};

export function fetchBookings(
  token: string,
  filters: BookingsQueryFilters,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    page: String(filters.page),
    page_size: String(filters.pageSize),
  });
  if (filters.status) params.set("status", filters.status);
  if (filters.serviceType) params.set("service_type", filters.serviceType);
  if (filters.search) params.set("search", filters.search);

  return apiFetch<BookingsListResponse>(`/admin/bookings/?${params.toString()}`, {
    token,
    signal,
  });
}
