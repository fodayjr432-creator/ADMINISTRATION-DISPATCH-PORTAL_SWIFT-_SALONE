"use client";

import { cn } from "@/lib/utils";

import type { ReactNode } from "react";

type TableColumn<T extends object> = {
  key: string;
  header: string;
  cell?: (row: T) => ReactNode;
  className?: string;
};

export type DataTableProps<T extends object> = {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  rowKey?: keyof T;
  className?: string;
};

export function DataTable<T extends object>({
  columns,
  data,
  loading = false,
  emptyMessage = "No records available.",
  rowKey = "id" as keyof T,
  className,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className={cn("rounded-xl border border-line bg-surface", className)}>
        <div className="flex items-center justify-center rounded-lg border border-dashed border-line bg-surface-muted p-8 text-center">
          <span className="text-sm text-muted">Loading records…</span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("rounded-xl border border-line bg-surface overflow-hidden", className)}>
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="border-b border-line bg-surface-muted">
            {columns.map((column) => (
              <th
                key={column.key}
                className={cn(
                  "px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted",
                  column.className,
                )}
                scope="col"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-xs text-muted"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr
                key={String(Reflect.get(row, rowKey))}
                className="border-b border-line last:border-0 hover:bg-surface-muted"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      "px-4 py-3 text-sm text-ink",
                      column.className,
                    )}
                  >
                    {column.cell
                      ? column.cell(row)
                      : String(Reflect.get(row, column.key) ?? "—")}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
