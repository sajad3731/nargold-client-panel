import React from "react";

import { Skeleton, Spinner } from "@nargold/uikit";

/** Mirrors the receipt preview dropzone (image + bottom action). */
export function ReceiptDropzoneSkeleton() {
  return (
    <div
      className="relative h-[170px] w-full overflow-hidden rounded-xl border border-border bg-muted/40"
      aria-busy
      aria-label="در حال بارگذاری تصویر فیش"
    >
      <Skeleton className="absolute inset-0 size-full rounded-none" />
      <Spinner className="absolute top-1/2 left-1/2 size-8 -translate-x-1/2 -translate-y-1/2 text-primary" />
      <div className="absolute bottom-2 left-2">
        <Skeleton className="h-8 w-24 rounded-md" />
      </div>
    </div>
  );
}
