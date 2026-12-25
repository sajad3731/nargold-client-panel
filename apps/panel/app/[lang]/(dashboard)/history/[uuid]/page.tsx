"use client";

import { Suspense } from "react";
import { notFound, useParams, useSearchParams } from "next/navigation";

import { Button, ChevronRight, Skeleton } from "@nargold/uikit";

import { useBackStack } from "@/lib/back-stack";

import DepositHistoryItemDetail from "../_components/DepositHistoryItemDetail";
import RedeemHistoryItemDetail from "../_components/RedeemHistoryItemDetail";
import RewardsHistoryItemDetail from "../_components/RewardsHistoryItemDetail";
import WithdrawHistoryItemDetail from "../_components/WithdrawHistoryItemDetail";

const HistoryItemDetailContent = () => {
  const searchParams = useSearchParams();
  const params = useParams<{ uuid: string }>();
  const category = searchParams.get("category");
  const sourceType = searchParams.get("sourceType");
  const uuid = params.uuid;
  const { goBack } = useBackStack();

  if (!category) {
    return notFound();
  }
  return (
    <div className="w-full lg:pt-8">
      <div className="mx-auto w-full max-w-[450px]">
        {/* Redeem detail renders its own top bar. */}
        {(category === "deposit" || category === "withdraw") && (
          <div className="px-4 py-2 lg:hidden">
            <Button
              variant="ghost"
              className="p-0 text-muted-foreground hover:bg-transparent"
              onClick={() => void goBack(`/history?category=${category}`)}
            >
              <ChevronRight className="h-4 w-4" /> بازگشت
            </Button>
          </div>
        )}
        {category === "deposit" && <DepositHistoryItemDetail uuid={uuid} />}
        {category === "withdraw" && <WithdrawHistoryItemDetail uuid={uuid} />}
        {category === "redeem" && <RedeemHistoryItemDetail uuid={uuid} />}
        {category === "reward" && <RewardsHistoryItemDetail uuid={uuid} sourceType={sourceType} />}
      </div>
    </div>
  );
};

/** `useSearchParams` suspends — keep the bailout scoped to this subtree. */
const HistoryItemDetailFallback = () => (
  <div className="w-full lg:pt-8">
    <div className="mx-auto w-full max-w-[450px]">
      <div className="w-full bg-background p-4 shadow-xl lg:rounded-3xl lg:p-6">
        <Skeleton className="mx-auto h-10 w-10 rounded-full" />
        <Skeleton className="mx-auto mt-3 h-7 w-32 rounded-full" />
        <Skeleton className="mt-6 h-48 w-full rounded-2xl" />
      </div>
    </div>
  </div>
);

const Page = () => (
  <Suspense fallback={<HistoryItemDetailFallback />}>
    <HistoryItemDetailContent />
  </Suspense>
);

export default Page;
