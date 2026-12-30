import { Clock3 } from "lucide-react";

import { cn } from "@/lib/utils";

import type { LucideIcon } from "lucide-react";

type MetricCardProps = {
  label: string;
  hint: string;
  value: string;
  status: "pending" | "ready" | "error";
  icon: LucideIcon | null;
};

export function MetricCard({
  label,
  hint,
  value,
  status,
  icon: Icon,
}: MetricCardProps) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            {label}
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            {value}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">{hint}</p>
        </div>
        {Icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      <div className="mt-4 flex items-center gap-1.5 border-t border-line pt-3">
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            status === "pending" && "bg-accent-400",
            status === "ready" && "bg-success-500",
            status === "error" && "bg-danger-500",
          )}
        />
        <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
          {status === "pending" && "Pending backend aggregation"}
          {status === "ready" && "Backend data"}
          {status === "error" && "Unavailable"}
        </span>
        <Clock3 className="ml-auto h-3.5 w-3.5 text-line" />
      </div>
    </div>
  );
}
