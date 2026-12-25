import React from "react";

import { Skeleton } from "@nargold/uikit";

/**
 * Route loading UI. Mirrors the reports shell (title, category chips, rows) so
 * the layout is painted immediately on navigation.
 */
export default function HistoryLoading() {
  return (
    <div className="w-full py-5" dir="rtl">
      <div className="mx-auto w-full max-w-[1072px] px-4">
        <div className="w-full rounded-3xl bg-background pt-4 lg:p-6">
          <Skeleton className="h-7 w-24" />

          <div className="mt-4 flex items-center gap-x-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-8 w-24 rounded-lg" />
            ))}
          </div>

          <div className="mt-6 flex w-full flex-col gap-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
