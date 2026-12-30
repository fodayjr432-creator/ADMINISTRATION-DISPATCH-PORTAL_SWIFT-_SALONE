"use client";

import { cn } from "@/lib/utils";

import type { InputHTMLAttributes } from "react";

export function Input({
  className,
  label,
  error,
  helper,
  required,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  helper?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1">
      {label && (
        <label
          className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted"
        >
          {label}{required && <span className="text-danger-500" aria-hidden="true"> *</span>}
        </label>
      )}
      <input
        className={cn(
          "h-11 w-full rounded-md border bg-white px-3 text-sm text-ink placeholder:text-muted transition-colors",
          "focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100",
          "disabled:bg-surface-muted disabled:cursor-not-allowed",
          error ? "border-danger-500 focus:ring-danger-100" : "border-line",
          className,
        )}
        {...props}
      />
      {error && (
        <p className="text-[10px] font-medium text-danger-600">{error}</p>
      )}
      {helper && !error && (
        <p className="text-[10px] leading-relaxed text-muted">{helper}</p>
      )}
    </div>
  );
}
