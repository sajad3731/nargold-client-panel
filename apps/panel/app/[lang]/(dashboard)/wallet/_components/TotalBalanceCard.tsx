"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { EyeClosed, EyeIcon } from "lucide-react";

import { useLedgerGetPortfolioStatsNormalized } from "@nargold/data";
import { Button, cn, Skeleton } from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useBalanceHidden } from "@/lib/balance-visibility";
import { useFeatureDisabled } from "@/lib/features";

import WalletQuickActions from "./WalletQuickActions";

const TotalBalanceCard = () => {
  const [showAmount, setShowAmount] = useState(false);
  const { isHidden: isBalanceHidden, toggle: toggleBalanceHidden } = useBalanceHidden();
  // WALLET_PNL gates the today's profit/loss percent and amount.
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");
  const { userUuid } = useProfileUser();

  const statsQuery = useLedgerGetPortfolioStatsNormalized(userUuid, undefined, {
    query: { enabled: !!userUuid },
  });

  const isLoading = statsQuery.isLoading;
  const stats = statsQuery.data?.data;
  const totalValue = stats?.total_value_irt;
  const changePercent = stats?.change_24h_percent;
  const changeAmount = stats?.change_24h_amount_irt;
  const isChangeUp = !decimalize(changeAmount ?? changePercent ?? 0).lt(0);

  useEffect(() => {
    if (pnlGated) return; // nothing to rotate when there's no data

    const id = setInterval(() => {
      setShowAmount((prev) => !prev);
    }, 5000);

    return () => clearInterval(id);
  }, [pnlGated]);

  const isChangeZero = decimalize(changeAmount ?? 0).isZero();

  let changeColorClass = "";
  if (!isChangeZero) {
    changeColorClass = isChangeUp
      ? "text-green-700 dark:text-green-500"
      : "text-red-700 dark:text-red-500";
  }

  return (
    <div className="relative w-full overflow-hidden bg-background pt-8 pb-1 lg:rounded-3xl lg:px-8 lg:py-10">
      {/* ---background-images-------------------------------- */}
      <Image
        alt=""
        src="/assets/images/wallet/wallet-balance-card-image-1.png"
        width={1273}
        height={759}
        loading="eager"
        className="absolute top-0 -left-8 z-1 w-[200px] opacity-70 lg:top-0 lg:left-0 lg:w-[310px]"
      />
      <Image
        alt=""
        src="/assets/images/wallet/wallet-balance-card-image-2.png"
        width={865}
        height={759}
        loading="eager"
        className="absolute top-8 -right-12 z-1 w-[200px] opacity-70 lg:top-0 lg:right-0"
      />

      {/* -------contetn--------------------- */}
      <div className="relative z-2 w-full">
        <div className="mx-auto flex w-fit items-center gap-x-1 lg:mx-0">
          <div className="text-xs font-normal text-muted-foreground lg:text-sm">
            ارزش کل دارایی‌ها
          </div>
          <Button
            variant="ghost"
            aria-label="نمایش یا پنهان کردن موجودی"
            className="h-5 w-5 p-0 hover:bg-transparent"
            onClick={toggleBalanceHidden}
          >
            {isBalanceHidden ? (
              <EyeClosed className="h-5! w-5! text-muted-foreground" />
            ) : (
              <EyeIcon className="h-5! w-5! text-muted-foreground" />
            )}
          </Button>
        </div>

        <div className="mt-3 flex w-full flex-col items-center lg:flex-row lg:justify-between">
          <div className="flex items-center gap-x-1">
            {isLoading ? (
              <Skeleton className="h-9 w-28 rounded-full" />
            ) : (
              <StatefulText
                className="text-2xl font-bold text-foreground lg:text-3xl"
                isHidden={isBalanceHidden}
              >
                {totalValue}
              </StatefulText>
            )}
            <div className="text-xs font-medium text-muted-foreground lg:text-sm">تومان</div>
          </div>
          <div className="mt-3 flex items-center gap-x-2.5 lg:mt-0">
            <div className="text-xs font-normal text-muted-foreground lg:text-sm">
              تغییرات امروز
            </div>
            {isLoading ? (
              <Skeleton className="h-5 w-9 rounded-full" />
            ) : (
              <>
                <StatefulText
                  className="hidden text-xs font-normal lg:inline-block lg:text-sm"
                  isColorful
                  isPercentage
                  showPlusIcon
                  isHidden={isBalanceHidden}
                >
                  {pnlGated ? undefined : changePercent}
                </StatefulText>
                <div className="relative h-4 overflow-hidden lg:hidden">
                  <div
                    className={cn(
                      "flex flex-col transition-transform duration-500 ease-in-out motion-reduce:transition-none",
                      showAmount ? "-translate-y-4" : "translate-y-0",
                    )}
                  >
                    <div className="flex h-4 items-center">
                      <StatefulText
                        className="text-xs leading-4 font-normal lg:text-sm"
                        isColorful
                        isPercentage
                        showPlusIcon
                        isHidden={isBalanceHidden}
                      >
                        {pnlGated ? undefined : changePercent}
                      </StatefulText>
                    </div>

                    <div className="flex h-4 items-center gap-x-1">
                      <StatefulText
                        className="text-xs leading-4 font-normal"
                        isColorful
                        isHidden={isBalanceHidden}
                      >
                        {pnlGated ? undefined : changeAmount}
                      </StatefulText>
                      <div className={cn("text-xs font-normal", changeColorClass)}>تومان</div>
                    </div>
                  </div>
                </div>
              </>
            )}
            <div className="hidden items-center gap-x-1 lg:flex">
              {isLoading ? (
                <Skeleton className="h-5 w-10 rounded-full" />
              ) : (
                <StatefulText className="text-sm font-normal" isColorful isHidden={isBalanceHidden}>
                  {pnlGated ? undefined : changeAmount}
                </StatefulText>
              )}
              <div className={cn("text-sm font-normal", changeColorClass)}>تومان</div>
            </div>
          </div>
        </div>

        <div className="mt-8 hidden lg:block">
          <WalletQuickActions />
        </div>
      </div>
    </div>
  );
};

export default TotalBalanceCard;
