"use client";

import { LogOut, Menu } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/features/auth/auth-context";
import { getNavLabel } from "@/components/app/nav-config";
import { Button } from "@/components/ui/button";
import { initials } from "@/lib/utils";

export function AppHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const currentLabel = getNavLabel(pathname);

  const handleSignOut = async () => {
    await signOut();
    router.replace("/login");
  };

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email ??
    "Staff account";
  const avatar = initials(
    (user?.user_metadata?.full_name as string | undefined) ?? null,
    user?.email,
  );

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="rounded-md p-2 text-muted hover:bg-surface-muted hover:text-ink lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
          Administration
        </p>
        <p className="truncate text-sm font-semibold text-ink">{currentLabel}</p>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="max-w-[220px] truncate text-xs font-medium text-ink">
            {displayName}
          </p>
          <p className="truncate text-[11px] text-muted">{user?.email ?? "Staff account"}</p>
        </div>
        <div
          aria-hidden="true"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800"
        >
          {avatar}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          aria-label="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
