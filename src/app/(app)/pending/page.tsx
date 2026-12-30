import {
  BarChart3,
  Building2,
  Car,
  ClipboardList,
  LifeBuoy,
  Package,
  RadioTower,
  Route,
  ScrollText,
  UserCog,
  Users,
} from "lucide-react";
import { CircleDollarSign, SatelliteDish } from "lucide-react";

import { DataState } from "@/components/ui/data-state";

const modules = [
  {
    slug: "dispatch",
    label: "Dispatch",
    description:
      "National and regional operational queues, driver/vehicle eligibility, assignment and escalation.",
    icon: RadioTower,
  },
  {
    slug: "bookings",
    label: "Bookings",
    description:
      "Booking oversight, status review and operational administration.",
    icon: ClipboardList,
  },
  {
    slug: "trips",
    label: "Trips",
    description:
      "Trip lifecycle review and operational status monitoring.",
    icon: Route,
  },
  {
    slug: "drivers",
    label: "Drivers",
    description:
      "Driver verification, operational history and account oversight.",
    icon: Users,
  },
  {
    slug: "vehicles",
    label: "Vehicles",
    description:
      "Fleet vehicle oversight, verification and restrictions.",
    icon: Car,
  },
  {
    slug: "fleet",
    label: "Fleet",
    description:
      "Fleet-company verification and national fleet oversight.",
    icon: Building2,
  },
  {
    slug: "deliveries",
    label: "Deliveries",
    description:
      "Delivery request oversight, progress review and proof metadata.",
    icon: Package,
  },
  {
    slug: "finance",
    label: "Finance",
    description:
      "Financial review, refund approvals, reconciliation and reports.",
    icon: CircleDollarSign,
  },
  {
    slug: "support",
    label: "Support",
    description:
      "Support cases, assignment, notes, escalation and resolution.",
    icon: LifeBuoy,
  },
  {
    slug: "reports",
    label: "Reports",
    description:
      "National and regional reporting with documented calculations.",
    icon: BarChart3,
  },
  {
    slug: "staff",
    label: "Staff",
    description:
      "Platform staff identity, access requests, roles and account status.",
    icon: UserCog,
  },
  {
    slug: "audit-logs",
    label: "Audit logs",
    description:
      "Searchable, filterable and authorized audit-log review.",
    icon: ScrollText,
  },
];

export default async function PendingPage({
  searchParams,
}: {
  searchParams: Promise<{ module?: string }>;
}) {
  const moduleParam = (await searchParams).module;
  const selected =
    modules.find((item) => item.slug === moduleParam) ?? modules[0];

  return (
    <div className="mx-auto max-w-3xl">
      <DataState
        variant="pending"
        title={`${selected.label} is not implemented yet`}
        description={`${selected.description} This interface is intentionally showing an honest pending state. Backend endpoints, business rules and permissions are tracked in the frontend/backend integration matrix.`}
        action={
          <div className="flex items-center gap-2 text-[11px] text-muted">
            <SatelliteDish className="h-4 w-4" />
            Pending implementation — no fabricated operational data
          </div>
        }
      />
    </div>
  );
}
