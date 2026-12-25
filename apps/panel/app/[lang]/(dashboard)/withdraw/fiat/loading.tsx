import React from "react";

import { Skeleton } from "@nargold/uikit";

/**
 * Route loading UI. Mirrors the withdraw form (back row, amount card, account
 * selector, summary, CTA) so the page does not shift when it mounts.
 */
export default function WithdrawFiatLoading() {
  return (
    <div className="mx-auto w-full max-w-[412px]" dir="rtl">
      <div className="flex items-center justify-between gap-2 px-4 py-3 md:px-0">
        <Skeleton className="h-8 w-20 rounded-md" />
        <Skeleton className="size-9 rounded-md" />
      </div>

      <div className="flex flex-col gap-4 rounded-3xl bg-background px-4 py-4 md:p-6 md:shadow-card-md">
        <Skeleton className="h-36 w-full rounded-2xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />

        <div className="mt-4 flex flex-col gap-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>

        <Skeleton className="mt-4 h-12 w-full rounded-xl" />
      </div>
    </div>
  );
}
