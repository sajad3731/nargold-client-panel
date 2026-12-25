import React from "react";
import Link from "next/link";

import { Button, ChevronLeft, TradeIcon } from "@nargold/uikit";

const RedeemEmptyState = () => {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-y-4 pt-32 lg:py-20">
      <TradeIcon className="text-muted-foregroundu h-10 w-10" />
      <div className="text-center text-xs font-semibold text-foreground">
        لیست تاریخچه شما خالی است
      </div>
      <div className="mt-2 text-center text-xs font-normal text-muted-foreground">
        شمش های خود را به سبد خرید اضافه کنید
      </div>
      <Link href="/redeem-assets">
        <Button variant="secondary">
          دریافت فیزیکی <ChevronLeft className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
};

export default RedeemEmptyState;
