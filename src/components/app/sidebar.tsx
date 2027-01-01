"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { BrandWordmark } from "@/components/brand/brand";
import {
  isNavActive,
  navSections,
} from "@/components/app/nav-config";
import { useAuth } from "@/features/auth/auth-context";
import { cn } from "@/lib/utils";

export function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { identity } = useAuth();

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-brand-950/60 lg:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-brand-950 text-white transition-transform duration-200 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <BrandWordmark light />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-md p-2 text-brand-200 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          <div className="space-y-6">
            {navSections.map((section) => {
              const items = section.items.filter(
                (item) =>
                  !item.roles ||
                  (identity?.platform_role !== null &&
                    identity?.platform_role !== undefined &&
                    item.roles.includes(identity.platform_role)),
              );
              if (items.length === 0) return null;

              return (
              <div key={section.label}>
                <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-300">
                  {section.label}
                </p>
                <ul className="space-y-1">
                  {items.map((item) => {
                    const active = isNavActive(pathname, item.href);
                    const Icon = item.icon;

                    return (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          onClick={item.status === "pending" ? onClose : undefined}
                          className={cn(
                            "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                            active
                              ? "bg-brand-700 text-white shadow-sm"
                              : "text-brand-100 hover:bg-white/10 hover:text-white",
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="flex-1">{item.label}</span>
                          {item.status === "pending" && (
                            <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="text-[11px] leading-relaxed text-brand-200">
            Authorization is enforced by the Django backend. Frontend navigation
            is not a security boundary.
          </p>
        </div>
      </aside>
    </>
  );
}
