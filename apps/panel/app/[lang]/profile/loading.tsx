import React from "react";

import { Skeleton } from "@nargold/uikit";

/**
 * Route loading UI. Mirrors the profile shell (back control, sidebar, content)
 * so switching between profile sub-routes does not collapse the layout.
 */
export default function ProfileLoading() {
  return (
    <div className="mx-auto px-4 pt-4 pb-8 md:pt-4 lg:max-w-fit" dir="rtl">
      <Skeleton className="mb-2 h-8 w-20 rounded-md" />

      <div className="w-full rounded-3xl bg-background lg:flex lg:p-6">
        <div className="hidden w-[260px] shrink-0 flex-col gap-2 lg:flex">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-11 w-full rounded-xl" />
          ))}
        </div>

        <div className="flex w-full flex-col gap-4 lg:w-[520px] lg:pr-6">
          <Skeleton className="h-7 w-40" />
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
