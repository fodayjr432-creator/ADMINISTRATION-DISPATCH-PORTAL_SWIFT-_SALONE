"use client";

import { X } from "lucide-react";

import { cn } from "@/lib/utils";

import type { ReactNode } from "react";

type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "danger";
  onConfirm?: () => void;
  confirmDisabled?: boolean;
  children: ReactNode;
};

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  onConfirm,
  confirmDisabled,
  children,
}: DialogProps) {
  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-brand-950/60 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className={cn(
            "rounded-xl border border-line bg-surface shadow-lg w-full max-w-md p-6",
            variant === "danger" && "border-danger-100",
          )}
        >
          <div className="flex items-start gap-3 mb-4">
            {variant === "danger" && (
              <div className="mt-0.5 shrink-0 rounded-full bg-danger-50 p-1.5">
                <X className="h-4 w-4 text-danger-500" />
              </div>
            )}
            <div className="flex-1">
              <h2 className="text-sm font-semibold text-ink">{title}</h2>
              {description && (
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {description}
                </p>
              )}
            </div>
          </div>
          <div className="mt-5 flex flex-col-reverse sm:flex-row sm:justify-end sm:gap-2 gap-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-line bg-white px-4 py-2.5 text-sm text-ink hover:bg-surface-muted transition-colors"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={confirmDisabled}
              aria-disabled={confirmDisabled}
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none",
                variant === "danger"
                  ? "bg-danger-500 text-white hover:bg-danger-600"
                  : "bg-brand-700 text-white hover:bg-brand-800",
              )}
            >
              {confirmLabel}
            </button>
          </div>
          {children && <div className="mt-4">{children}</div>}
        </div>
      </div>
    </>
  );
}
