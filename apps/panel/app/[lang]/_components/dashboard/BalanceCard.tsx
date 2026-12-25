"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeClosed, TrendingDown, TrendingUp } from "lucide-react";

import { Button, GoldsIcon, Skeleton } from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import StatefulText from "@/components/stateful-text/StatefulText";
import { useFeatureDisabled } from "@/lib/features";

type assetType = "GOLD" | "SILVER";

interface Props {
  assetType: assetType;
  balance?: number | string | null;
  balanceInTmn?: number | string | null;
  /** 24h change as a percentage (backend exposes `change_24h_percent`). */
  changePercent?: number | string | null;
  isLoading?: boolean;
  isMarketActive?: boolean;
}

const BalanceCard = ({
  assetType,
  balance,
  balanceInTmn,
  changePercent,
  isLoading = false,
  isMarketActive = false,
}: Props) => {
  const [isAssetHide, setIsAssetHide] = useState(false);
  // WALLET_PNL gates the 24h profit/loss number.
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div
      className={`flex h-full w-full flex-col rounded-2xl p-4 ${assetType === "GOLD" ? "bg-linear-to-l from-[#FDF063] to-[#F7ED7D] dark:from-[#E5EA53]" : "bg-linear-to-l from-[#C0CCD3] to-[#CFDFE7]"}`}
    >
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-x-1">
          <GoldsIcon
            className={`h-4 w-4 ${assetType === "GOLD" ? "text-amber-500" : "text-neutral-400"}`}
          />
          <div
            className={`text-xs font-medium ${assetType === "GOLD" ? "text-amber-700" : "text-neutral-700"}`}
          >
            موجودی {assetType === "GOLD" ? "طلا" : "نقره"}
          </div>
        </div>
        {isAssetHide ? (
          <Button
            variant="ghost"
            aria-label="نمایش موجودی"
            onClick={() => {
              setIsAssetHide(false);
            }}
            className="h-6 w-6 p-0 hover:bg-transparent"
          >
            <EyeClosed
              className={`w-5 ${assetType === "GOLD" ? "text-amber-500" : "text-neutral-500"}`}
            />
          </Button>
        ) : (
          <Button
            variant="ghost"
            aria-label="پنهان کردن موجودی"
            onClick={() => {
              setIsAssetHide(true);
            }}
            className="h-6 w-6 p-0 hover:bg-transparent"
          >
            <Eye
              className={`w-5 ${assetType === "GOLD" ? "text-amber-500" : "text-neutral-500"}`}
            />
          </Button>
        )}
      </div>

      <div className="mt-auto flex w-full items-center justify-between pt-5">
        <div>
          <div className="flex items-center gap-x-1">
            {balance === null ? (
              <div className="text-lg font-medium text-black">خطا در محاسبه</div>
            ) : (
              <StatefulText className="text-xl font-medium text-black" isHidden={isAssetHide}>
                {balance ?? 0}
              </StatefulText>
            )}
            <span className="text-xs font-medium text-neutral-600">گــرم</span>
          </div>
          {/* eslint-disable-next-line no-nested-ternary -- simple 3-way mapping, a helper would hurt readability */}
          {!isMarketActive ? (
            <div
              className={`text-[10px] font-normal lg:text-xs ${assetType === "GOLD" ? "text-amber-700" : "text-zinc-500"}`}
            >
              امکان خرید و فروش {assetType === "GOLD" ? "طلا" : "نقره"} به‌زودی فراهم می‌شود.
            </div>
          ) : decimalize(balance).isZero() ? (
            <div
              className={`text-[10px] font-normal lg:text-xs ${assetType === "GOLD" ? "text-amber-700" : "text-zinc-500"}`}
            >
              اینجا خانه‌ی {assetType === "GOLD" ? "طلا" : "نقره"} های توست.
            </div>
          ) : (
            <div className="mt-1.5 flex items-center gap-x-0.5">
              <StatefulText className="text-sm font-normal text-neutral-600" isHidden={isAssetHide}>
                {balanceInTmn}
              </StatefulText>
              <span className="text-[10px] font-medium text-neutral-600">تومان</span>
            </div>
          )}
        </div>

        {!decimalize(balance).isZero() && isMarketActive && (
          <div className="flex flex-col items-end">
            <div className="text-xs leading-4 font-normal text-neutral-600">تغییرات ۲۴ ساعته</div>
            <div className="mt-1 flex items-center gap-x-1">
              {!(pnlGated || decimalize(changePercent ?? 0).isZero() || isAssetHide) &&
                decimalize(changePercent ?? 0).greaterThan(0) && (
                  <TrendingUp className="h-4 w-4 text-green-600" />
                )}
              {!(pnlGated || decimalize(changePercent ?? 0).isZero() || isAssetHide) &&
                !decimalize(changePercent ?? 0).greaterThan(0) && (
                  <TrendingDown className="h-4 w-4 text-red-600" />
                )}

              <StatefulText
                className="text-xs font-normal text-black"
                isColorful
                isPercentage
                showPlusIcon
                isHidden={isAssetHide}
              >
                {pnlGated ? undefined : changePercent}
              </StatefulText>
            </div>
          </div>
        )}
      </div>

      {isMarketActive && (
        <div className="mt-5 flex w-full items-center gap-x-2">
          <Link
            href={
              assetType === "GOLD"
                ? "/trade?mode=buy&metal_type=GOLD18"
                : "/trade?mode=buy&metal_type=SILVER999"
            }
            className="flex-1 shrink-0"
          >
            <Button
              size="sm"
              className={`h-8 w-full text-xs font-medium ${assetType === "GOLD" ? "bg-brand text-amber-950 hover:bg-amber-300" : "bg-[#27272A] text-[#FAFAFA] hover:bg-[#202021]"}`}
            >
              خرید {assetType === "GOLD" ? "طلا" : "نقره"}
            </Button>
          </Link>
          {!decimalize(balance).isZero() && (
            <Link
              href={
                assetType === "GOLD"
                  ? "/trade?mode=sell&metal_type=GOLD18"
                  : "/trade?mode=sell&metal_type=SILVER999"
              }
              className="flex-1 shrink-0"
            >
              <Button
                size="sm"
                className="h-8 w-full bg-[#FAFAFA] text-xs font-medium text-[#18181B] hover:bg-[#e6e6e6] hover:text-[text-[#18181B]]"
              >
                فروش {assetType === "GOLD" ? "طلا" : "نقره"}
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default BalanceCard;

const Loading = () => {
  return (
    <div className="w-full rounded-2xl bg-muted/50 p-4 lg:bg-card">
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-x-1">
          <Skeleton className="h-4 w-4 rounded-full" />
          <Skeleton className="h-4 w-[60px] rounded-full" />
        </div>
        <Skeleton className="h-6 w-6 rounded-full" />
      </div>

      <div className="mt-5 flex w-full items-center justify-between">
        <div>
          <div className="flex items-center gap-x-1">
            <Skeleton className="h-7 w-12 rounded-full" />
          </div>
          <div className="mt-1.5 flex items-center gap-x-0.5">
            <Skeleton className="h-4 w-[60px] rounded-full" />
          </div>
        </div>

        <div className="flex flex-col items-end">
          <Skeleton className="h-4 w-[70px] rounded-full" />
          <div className="mt-1 flex items-center gap-x-1">
            <Skeleton className="h-4 w-[74px] rounded-full" />
          </div>
        </div>
      </div>

      <div className="mt-5 flex w-full items-center gap-x-2">
        <Skeleton className="h-8 flex-1 rounded-full" />
        <Skeleton className="h-8 flex-1 rounded-full" />
      </div>
    </div>
  );
};
