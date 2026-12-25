"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { Button, ChevronRight, Skeleton } from "@nargold/uikit";

import { useBackStack } from "@/lib/back-stack";

import DepositHistory from "./_components/DepositHistory";
import GoldsTransactions from "./_components/GoldsTransactions";
import RedeemHistory from "./_components/RedeemHistory";
import RewardsHistory from "./_components/RewardsHistory";
import TradeHistory from "./_components/TradeHistory";
import WithdrawHistory from "./_components/WithdrawHistory";

const categories = [
  {
    value: "trade",
    label: "خرید و فروش",
  },
  {
    value: "deposit",
    label: "واریز",
  },
  {
    value: "withdraw",
    label: "برداشت",
  },
  {
    value: "redeem",
    label: "دریافت فیزیکی",
  },
  {
    value: "rewards",
    label: "جوایز و هدایا",
  },
  // {
  //   value: "golds-transactions",
  //   label: "تراکنش های طلا",
  // },
];

const HistoryContent = () => {
  const searchParams = useSearchParams();
  const category = searchParams.get("category");

  const router = useRouter();
  const { goBack } = useBackStack();

  // Must stay in an effect, not run during render. With Cache Components the
  // route is preserved by <Activity> instead of being unmounted on navigation,
  // so it keeps re-rendering after you leave — at which point `useSearchParams`
  // reflects the *new* URL, `category` reads as null, and a render-time redirect
  // would drag the user straight back to /history. Effects are cleaned up while
  // the route is hidden, so this only fires when the route is actually active.
  //
  // `replace` rather than `push` so the param-less entry isn't pushed onto the
  // history stack, where Back would bounce off this redirect forever.
  useEffect(() => {
    if (!category) {
      router.replace("/history?category=trade");
    }
  }, [category, router]);

  return (
    <div className="w-full py-5">
      <div className="mx-auto w-full max-w-[1072px] px-4">
        <Button
          variant="ghost"
          className="p-0 text-muted-foreground hover:bg-transparent lg:hidden"
          onClick={() => void goBack("/trade")}
        >
          <ChevronRight className="h-4 w-4" /> بازگشت
        </Button>
        <div className="w-full rounded-3xl bg-background pt-4 lg:p-6">
          <div className="text-xl font-bold text-foreground">گزارشات</div>

          {/* -------categories---------------- */}
          <div className="hide-scroll mt-4 flex items-center gap-x-2 overflow-x-auto">
            {categories.map((item) => (
              <Link
                href={`/history?category=${item.value}`}
                key={item.value}
                className={`shrink-0 cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium ${category === item.value ? "border-brand bg-brand text-amber-950" : "border-border text-muted-foreground"}`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* -----------table------------------------------- */}
          <div className="w-full">
            {category === "trade" && <TradeHistory />}
            {category === "deposit" && <DepositHistory />}
            {category === "withdraw" && <WithdrawHistory />}
            {category === "redeem" && <RedeemHistory />}
            {category === "golds-transactions" && <GoldsTransactions />}
            {category === "rewards" && <RewardsHistory />}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * `useSearchParams` suspends, so the reading component needs its own boundary —
 * without it the whole route opts out of static prerendering.
 */
const HistoryFallback = () => (
  <div className="w-full py-5">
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

const Page = () => (
  <Suspense fallback={<HistoryFallback />}>
    <HistoryContent />
  </Suspense>
);

export default Page;
