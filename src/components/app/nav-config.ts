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
        href: "/pending?module=finance",
        icon: CircleDollarSign,
        status: "pending",
        module: "Finance",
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
        href: "/pending?module=staff",
        icon: UserCog,
        status: "pending",
        module: "Staff",
      },
      {
        label: "Audit logs",
        href: "/pending?module=audit-logs",
        icon: ScrollText,
        status: "pending",
        module: "Audit logs",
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
