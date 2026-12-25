import React from "react";
import Link from "next/link";

import { Button, ChevronLeft, TradeIcon } from "@nargold/uikit";

const TradeEmptyState = () => {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-y-4 pt-32 lg:py-20">
      <TradeIcon className="h-10 w-10 text-muted-foreground" />
      <div className="text-center text-xs font-semibold text-foreground">
        هنوز معامله‌ای انجام نشده
      </div>
      <Link href="/trade">
        <Button variant="secondary">
          شروع معامله <ChevronLeft className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
};

export default TradeEmptyState;
