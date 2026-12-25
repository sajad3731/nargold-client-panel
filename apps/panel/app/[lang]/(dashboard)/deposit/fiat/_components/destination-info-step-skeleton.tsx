import React from "react";

import { Skeleton } from "@nargold/uikit";

export function DestinationInfoStepSkeleton() {
  return (
    <div className="w-full overflow-hidden rounded-xl">
      <div className="flex w-full flex-col items-center gap-y-2 bg-brand pt-6 pb-4">
        <Skeleton className="h-5 w-5 rounded-full" />

        <Skeleton className="h-5 w-20 rounded-full" />

        <Skeleton className="h-4 w-20 rounded-full" />
      </div>
      <div className="flex w-full flex-col gap-y-2 bg-neutral-300 px-2 py-3 pt-3 dark:bg-neutral-800">
        {[1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-8 w-full rounded-full" />
        ))}
      </div>
    </div>
  );
}
