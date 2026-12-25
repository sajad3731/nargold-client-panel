import { Skeleton } from "@nargold/uikit";

const ROWS = [1, 2, 3, 4, 5];

/**
 * Structural skeleton for the Assets list/table, used as the next/dynamic
 * fallback. CSS-responsive at md (the real component's useIsMobile breakpoint
 * is 768px): mobile card rows below md, desktop table above.
 *
 * Row markup mirrors Assets' internal AssetsDesktopLoading / AssetsMobileLoading
 * exactly, so fallback → component-loading → data never shifts layout.
 */
export function AssetsSkeleton() {
  return (
    <>
      {/* ---- mobile (matches AssetsMobile shell + loading rows) ---- */}
      <div className="w-full md:hidden">
        <Skeleton className="h-5 w-28 rounded-full" />
        <div className="mt-4 flex w-full flex-col gap-y-2">
          {ROWS.map((item) => (
            <div
              key={item}
              className="flex w-full items-center justify-between rounded-lg border border-muted px-4 py-5"
            >
              <div className="flex items-center gap-x-3">
                <Skeleton className="h-6 w-6 rounded-full" />
                <div>
                  <Skeleton className="h-4 w-8 rounded-full" />
                  <Skeleton className="mt-1.5 h-4 w-9 rounded-full" />
                </div>
              </div>
              <div className="flex items-center gap-x-2">
                <Skeleton className="h-4 w-16 rounded-full" />
                <Skeleton className="h-5 w-5 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ---- desktop (matches AssetsDesktop shell + loading rows) ---- */}
      <div className="hidden w-full rounded-3xl bg-background p-6 md:block">
        <Skeleton className="h-6 w-32 rounded-full" />
        {/* table header */}
        <div className="mt-4 flex w-full items-center gap-x-2 py-4">
          <div className="flex flex-1 items-center justify-start">
            <Skeleton className="h-5 w-14 rounded-full" />
          </div>
          <div className="flex w-[100px] shrink-0 items-center justify-center">
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <div className="flex flex-1 items-center justify-center">
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
          <div className="flex flex-1 items-center justify-center">
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
          <div className="flex w-[130px] shrink-0 items-center justify-center">
            <Skeleton className="h-5 w-24 rounded-full" />
          </div>
          <div className="w-[210px] shrink-0" />
        </div>
        {/* table body */}
        <div className="w-full">
          {ROWS.map((item) => (
            <div
              key={item}
              className="flex w-full items-center gap-x-2 border-b border-border py-8 last:border-none"
            >
              <div className="flex flex-1 items-center gap-x-2">
                <Skeleton className="h-6 w-6 rounded-full" />
                <Skeleton className="h-5 w-8 rounded-full" />
              </div>
              <div className="flex w-[100px] shrink-0 items-center justify-center">
                <Skeleton className="h-5 w-8 rounded-full" />
              </div>
              <div className="flex flex-1 items-center justify-center">
                <Skeleton className="h-5 w-8 rounded-full" />
              </div>
              <div className="flex flex-1 items-center justify-center">
                <Skeleton className="h-5 w-8 rounded-full" />
              </div>
              <div className="flex w-[130px] items-center justify-center">
                <Skeleton className="h-5 w-8 rounded-full" />
              </div>
              <div className="flex w-[210px] items-center gap-x-2">
                <Skeleton className="h-8 flex-1 rounded-lg" />
                <Skeleton className="h-8 flex-1 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
