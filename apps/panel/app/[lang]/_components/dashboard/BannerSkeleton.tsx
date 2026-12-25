import { Skeleton } from "@nargold/uikit";

/**
 * Skeleton for the dashboard/wallet banner carousel.
 * The real carousel has its own `mt-6` and renders `rounded-lg` image slides,
 * so the placeholder carries the same margin and radius. Height is a best
 * effort — banner images are intrinsically sized, and the carousel renders
 * null when the API returns no banners.
 */
export function BannerSkeleton() {
  return (
    <div className="mt-6 w-full">
      <Skeleton className="h-36 w-full rounded-lg" />
    </div>
  );
}
