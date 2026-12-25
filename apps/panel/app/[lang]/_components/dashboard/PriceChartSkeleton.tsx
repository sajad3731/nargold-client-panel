import { Skeleton } from "@nargold/uikit";

/**
 * Structural skeleton for PriceChart. Mirrors the real card's box model
 * (wrapper p-4, header row, mobile tabs row, price line, chart area,
 * bottom range bar) so the skeleton → data transition causes zero CLS.
 *
 * Breakpoints: the real component switches tabs placement via useIsMobile
 * (768px ⇒ md:), and chart height via lg: classes — both mirrored here.
 */
export function PriceChartSkeleton() {
  return (
    <div className="h-full w-full rounded-2xl border border-muted bg-card p-4 lg:border-none">
      {/* header: icon + title (right), tabs + asset dropdown (left) */}
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-x-2">
          <Skeleton className="h-6 w-6 rounded-md" />
          <Skeleton className="h-5 w-32 rounded-full" />
        </div>
        <div className="flex items-center gap-x-2">
          <Skeleton className="hidden h-9 w-56 rounded-lg md:block" />
          <Skeleton className="h-10 w-20 rounded-lg" />
        </div>
      </div>

      {/* mobile time tabs row */}
      <div className="mt-4 w-full md:hidden">
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>

      {/* last price line (matches real loading placeholder) */}
      <Skeleton className="mt-4 h-4 w-[200px] rounded-full lg:mt-5" />

      {/* chart area */}
      <div className="mt-3 h-[140px] w-full lg:h-[230px]">
        <Skeleton className="h-full w-full rounded-lg" />
      </div>

      {/* price range bar */}
      <div className="mt-2 w-full border-t border-muted pt-3">
        <Skeleton className="h-16 w-full rounded-lg" />
      </div>
    </div>
  );
}
