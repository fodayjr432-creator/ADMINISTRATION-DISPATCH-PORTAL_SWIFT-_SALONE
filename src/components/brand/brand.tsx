import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={cn("h-10 w-10", className)}
    >
      <rect width="44" height="44" rx="13" fill="currentColor" />
      <path
        d="M22 10.5c-4.7 0-8.5 3.8-8.5 8.5 0 6.4 8.5 13.4 8.5 13.4s8.5-7 8.5-13.4c0-4.7-3.8-8.5-8.5-8.5Z"
        fill="#fff"
      />
      <circle cx="22" cy="19" r="3.1" fill="currentColor" />
      <path
        d="M13.5 29.5c1.4 4.1 4.8 6.8 8.9 8.2"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrandWordmark({
  compact = false,
  light = false,
}: {
  compact?: boolean;
  light?: boolean;
}) {
  return (
    <span className="flex items-center gap-3">
      <BrandMark
        className={cn(
          "h-10 w-10 shrink-0",
          light ? "text-brand-300" : "text-brand-700",
        )}
      />
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span
            className={cn(
              "text-[15px] font-semibold tracking-tight",
              light ? "text-white" : "text-ink",
            )}
          >
            Swift Salone
          </span>
          <span
            className={cn(
              "text-[10px] font-medium uppercase tracking-[0.18em]",
              light ? "text-brand-200" : "text-muted",
            )}
          >
            TINKAX BILTƐK
          </span>
        </span>
      )}
    </span>
  );
}
