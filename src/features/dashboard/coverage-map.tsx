import { MapPin, RadioTower } from "lucide-react";

import { Card, CardBody, CardHeader } from "@/components/ui/card";

export function CoverageMap() {
  return (
    <Card className="overflow-hidden">
      <CardHeader
        title="Nationwide coverage"
        description="Regional and dispatch coverage presentation."
        action={
          <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-muted">
            <RadioTower className="h-3.5 w-3.5" />
            Awaiting map data
          </span>
        }
      />
      <CardBody>
        <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-lg border border-line bg-surface-muted sm:min-h-[380px]">
          <div
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "linear-gradient(to right, #e2e9ef 1px, transparent 1px), linear-gradient(to bottom, #e2e9ef 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
          <div className="relative z-10 mx-auto max-w-xs px-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <MapPin className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-ink">
              Map layers pending
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Geospatial dispatch coverage, regional boundaries and live driver
              positions will appear here when the backend exposes an authorized
              map/location data contract.
            </p>
          </div>
          <div className="absolute bottom-3 left-3 flex flex-wrap gap-2">
            <span className="rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-muted">
              National operations
            </span>
            <span className="rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-muted">
              Regional scope pending
            </span>
            <span className="rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-muted">
              Live data pending
            </span>
          </div>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          No map is rendered because no verified geospatial data source is
          currently available. This placeholder does not represent coverage.
        </p>
      </CardBody>
    </Card>
  );
}
