import React from "react";

import { Skeleton } from "@nargold/uikit";

/**
 * Route loading UI. Mirrors the deposit flow shell (back/help row, step
 * progress, step body) so the wizard does not shift when it mounts.
 */
export default function DepositFiatLoading() {
  return (
    <div className="mx-auto w-full max-w-[404px]" dir="rtl">
      <div className="flex items-center justify-between gap-2 px-4 py-3 md:px-0">
        <Skeleton className="h-8 w-20 rounded-md" />
        <Skeleton className="size-9 rounded-md" />
      </div>

      <div className="flex flex-col overflow-hidden rounded-3xl bg-background px-4 md:p-6 md:shadow-card-md">
        <div className="flex min-h-[calc(100dvh-60px)] flex-col gap-5 md:min-h-auto">
          <div className="flex flex-col gap-2 pt-4 md:pt-0">
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-10" />
            </div>
            <Skeleton className="h-4 w-56" />
            <Skeleton className="mt-1 h-1.5 w-full rounded-full" />
          </div>

          <div className="flex flex-col gap-3">
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>

          <Skeleton className="mt-auto mb-4 h-12 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
