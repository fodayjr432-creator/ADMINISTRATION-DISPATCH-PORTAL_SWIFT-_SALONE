"use client";

import {
  AlertTriangle,
  Clock3,
  Loader2,
  ServerOff,
  ShieldAlert,
} from "lucide-react";

import { cn } from "@/lib/utils";

import type { ReactNode } from "react";

type DataStateProps = {
  variant?: "loading" | "error" | "empty" | "pending" | "forbidden";
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
};

const icons = {
  loading: Loader2,
  error: AlertTriangle,
  empty: ServerOff,
  pending: Clock3,
  forbidden: ShieldAlert,
};

export function DataState({
  variant = "pending",
  title,
  description,
  action,
  className,
}: DataStateProps) {
  const Icon = icons[variant];
  const isLoading = variant === "loading";

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-line bg-surface-muted px-6 py-8 text-center",
        className,
      )}
      role={isLoading ? "status" : "alert"}
      aria-live={isLoading ? "polite" : "assertive"}
    >
      <div
        className={cn(
          "mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-surface text-brand-700",
          isLoading && "animate-pulse",
        )}
      >
        <Icon className={cn("h-5 w-5", isLoading && "animate-spin")} />
      </div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description && (
        <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
