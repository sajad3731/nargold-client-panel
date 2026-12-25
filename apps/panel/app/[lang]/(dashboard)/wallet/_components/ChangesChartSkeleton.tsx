import { cn, Skeleton } from "@nargold/uikit";

/**
 * Top edge of the placeholder chart: a smooth rising spline, matching the
 * `type="basis"` curve the real `<Area>` draws. Split from the fill so the
 * same geometry can be stroked as a line and closed as an area.
 */
const CURVE =
  "M0,30 C6.7,28 13.3,25 20,24 C26.7,23 33.3,27.5 40,27 " +
  "C46.7,26.5 53.3,17 60,15 C66.7,13 73.3,19 80,18 C86.7,17 93.3,10 100,8";

/** Same curve, closed down to the baseline to make the filled area. */
const AREA = `${CURVE} L100,40 L0,40 Z`;

/**
 * Silhouette of a rising area chart. An SVG rather than a clipped box so the
 * top edge is a real curve, and `preserveAspectRatio="none"` lets it stretch to
 * whatever the container is without distorting the stroke — that is what
 * `vectorEffect="non-scaling-stroke"` is for.
 */
export function ChangesChartAreaSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("h-full w-full pb-0 lg:pb-5", className)}
      aria-busy
      aria-label="در حال بارگذاری نمودار"
    >
      <svg
        className="h-full w-full animate-pulse"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d={AREA} className="fill-muted" />
        <path
          d={CURVE}
          className="fill-none stroke-muted-foreground/30"
          strokeWidth={1.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

/**
 * Full-card skeleton for the dynamic import of `ChangesChart`.
 *
 * Mirrors the real wrapper exactly — `lg:pt-6`, `rounded-3xl`, lg-only title,
 * and the chart region absolutely pinned to the bottom on desktop — so the
 * chunk fallback, the query-loading state and the rendered chart all occupy the
 * same box with zero layout shift. `overflow-hidden` is load-bearing: the chart
 * region is pinned to `bottom-0` of a `rounded-3xl` card, so without it the
 * skeleton's square corners poke out past the card's rounding.
 */
export function ChangesChartSkeleton() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-3xl bg-background px-4 lg:px-0 lg:pt-6">
      <div className="hidden w-full px-4 lg:inline-block">
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
      <div className="right-0 bottom-0 h-[150px] w-full lg:absolute lg:h-[200px] lg:px-4">
        <ChangesChartAreaSkeleton />
      </div>
    </div>
  );
}
