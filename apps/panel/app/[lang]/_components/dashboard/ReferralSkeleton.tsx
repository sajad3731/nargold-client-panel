import { Skeleton } from "@nargold/uikit";

/**
 * Structural skeleton for the Referral card. Same wrapper box model as the
 * real component (p-4 lg:p-6, column → row at lg) so hydration causes no CLS.
 */
export function ReferralSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-muted bg-card p-4 lg:flex-row lg:items-center lg:border-none lg:p-6">
      <div>
        <div className="flex items-center gap-x-2">
          <Skeleton className="h-6 w-6 rounded-md" />
          <Skeleton className="h-5 w-28 rounded-full" />
        </div>
        <Skeleton className="mt-4 h-4 w-56 rounded-full lg:mt-2" />
      </div>
      <div className="mt-4 flex gap-2 lg:mt-0">
        <Skeleton className="h-9 flex-1 rounded-lg lg:w-[140px]" />
        <Skeleton className="h-9 flex-1 rounded-lg lg:w-[140px]" />
      </div>
    </div>
  );
}
