import {
  BarChart3,
  Building2,
  Car,
  CircleDollarSign,
  ClipboardList,
  LayoutDashboard,
  LifeBuoy,
  Package,
  RadioTower,
  Route,
  ScrollText,
  Settings,
  Users,
  UserCog,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  status: "ready" | "pending";
  module?: string;
  roles?: Array<"executive" | "central" | "finance" | "staff">;
};

export type NavSection = {
  label: string;
  items: NavItem[];
};

export const navSections: NavSection[] = [
  {
    label: "Operations",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        status: "ready",
        roles: ["executive"],
      },
      {
        label: "Dispatch",
        href: "/pending?module=dispatch",
        icon: RadioTower,
        status: "pending",
        module: "Dispatch",
      },
      {
        label: "Bookings",
        href: "/bookings",
        icon: ClipboardList,
        status: "ready",
        module: "Bookings",
        roles: ["executive", "central"],
      },
      {
        label: "Trips",
        href: "/pending?module=trips",
        icon: Route,
        status: "pending",
        module: "Trips",
      },
    ],
  },
  {
    label: "Fleet",
    items: [
      {
        label: "Drivers",
        href: "/pending?module=drivers",
        icon: Users,
        status: "pending",
        module: "Drivers",
      },
      {
        label: "Vehicles",
        href: "/pending?module=vehicles",
        icon: Car,
        status: "pending",
        module: "Vehicles",
      },
      {
        label: "Fleet",
        href: "/pending?module=fleet",
        icon: Building2,
        status: "pending",
        module: "Fleet",
      },
      {
        label: "Deliveries",
        href: "/pending?module=deliveries",
        icon: Package,
        status: "pending",
        module: "Deliveries",
      },
    ],
  },
  {
    label: "Administration",
    items: [
      {
        label: "Finance",
        href: "/finance",
        icon: CircleDollarSign,
        status: "ready",
        module: "Finance",
        roles: ["executive", "central", "finance"],
      },
      {
        label: "Support",
        href: "/pending?module=support",
        icon: LifeBuoy,
        status: "pending",
        module: "Support",
      },
      {
        label: "Reports",
        href: "/pending?module=reports",
        icon: BarChart3,
        status: "pending",
        module: "Reports",
      },
      {
        label: "Staff",
        href: "/staff",
        icon: UserCog,
        status: "ready",
        module: "Staff",
      },
      {
        label: "Audit logs",
        href: "/audit",
        icon: ScrollText,
        status: "ready",
        module: "Audit logs",
        roles: ["executive"],
      },
      {
        label: "Settings",
        href: "/pending?module=settings",
        icon: Settings,
        status: "pending",
        module: "Settings",
      },
    ],
  },
];

export const allNavItems = navSections.flatMap((section) => section.items);

export function getNavLabel(pathname: string): string {
  const match = allNavItems.find(
    (item) =>
      pathname === item.href ||
      (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`)),
  );

  return match?.label ?? "Administration";
}

export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  if (href.startsWith("/pending")) return pathname.startsWith("/pending");
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isRoleAllowedForPath(
  pathname: string,
  role: "executive" | "central" | "finance" | "staff" | null,
): boolean {
  const item = allNavItems.find(
    (candidate) =>
      candidate.status === "ready" &&
      (pathname === candidate.href || pathname.startsWith(`${candidate.href}/`)),
  );
  return !item?.roles || (role !== null && item.roles.includes(role));
}
