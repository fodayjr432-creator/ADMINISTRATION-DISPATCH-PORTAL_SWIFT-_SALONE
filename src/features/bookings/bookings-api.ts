"use client";

import { apiFetch, ApiError } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { useState } from "react";

import type { Booking } from "@/types/bookings";

export type BookingsQueryFilters = {
  status?: string;
  service_type?: string;
  region?: string;
  page?: number;
  page_size?: number;
  search?: string;
};

export type BookingsListResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Booking[];
};

export function useBookingsList(
  token: string | null,
  filters: BookingsQueryFilters = {},
) {
  const [error, setError] = useState<ApiError | null>(null);
  const { toast } = useToast();

  const fetchBookings = async (signal?: AbortSignal): Promise<BookingsListResponse> => {
    if (!token) {
      throw new ApiError({
        status: 401,
        code: "UNAUTHENTICATED",
        message: "Authentication required to view bookings.",
      });
    }

    const params = new URLSearchParams();
    if (filters.status) params.set("status", filters.status);
    if (filters.service_type) params.set("service_type", filters.service_type);
    if (filters.region) params.set("region", filters.region);
    if (filters.page) params.set("page", String(filters.page));
    if (filters.page_size) params.set("page_size", String(filters.page_size));
    if (filters.search) params.set("search", filters.search);

    const path = `/bookings/${params.toString() ? `?${params.toString()}` : ""}`;

    try {
      return await apiFetch<BookingsListResponse>(path, { token, signal });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err);
        toast({
          title: "Bookings could not be loaded",
          description: err.message,
          variant: err.status === 403 ? "danger" : "danger",
        });
      } else {
        const message = err instanceof Error ? err.message : "Unknown error.";
        setError(
          new ApiError({ status: 0, code: "UNKNOWN", message, details: err }),
        );
        toast({ title: "Bookings could not be loaded", description: message, variant: "danger" });
      }
      throw err;
    }
  };

  return {
    fetchBookings,
    error,
  };
}
