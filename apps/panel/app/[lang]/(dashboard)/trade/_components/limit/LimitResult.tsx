"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, History, RotateCcw, X } from "lucide-react";

import { Button } from "@nargold/uikit";

import { LIMIT_ORDERS_HREF } from "../order-type";
import { currencyLabel } from "../trade-math";
import { LimitProformaCard, type LimitSummary } from "./LimitProformaCard";

export type LimitResultState =
  | {
      status: "success";
      summary: LimitSummary;
      /** Base-currency logo, for metals without bespoke artwork. */
      metalLogoUrl: string | null;
      expiresAt: string | null;
    }
  | { status: "error"; message: string };

const LimitResult = ({
  mode,
  baseCurrency,
  result,
  onRetry,
}: {
  mode: "buy" | "sell";
  baseCurrency: string;
  result: LimitResultState;
  onRetry: () => void;
}) => {
  const isBuy = mode === "buy";
  const isSuccess = result.status === "success";

  return (
    <div className="h-dvh w-full lg:h-fit lg:py-8">
      <div className="relative mx-auto flex h-full w-full max-w-[430px] flex-col overflow-x-hidden bg-card p-4 lg:h-fit lg:rounded-3xl lg:p-6">
        <Image
          alt=""
          src={
            isSuccess
              ? "/assets/images/trade/trade-success-image.webp"
              : "/assets/images/trade/trade-error-image.webp"
          }
          width={isSuccess ? 1676 : 1280}
          height={isSuccess ? 872 : 880}
          loading="eager"
          className="pointer-events-none absolute top-0 left-0 w-full"
        />

        <div
          className={`relative z-2 flex flex-1 flex-col items-center pt-24 ${isSuccess ? "" : "justify-center"}`}
        >
          <div
            className={`flex size-[52px] items-center justify-center rounded-2xl ${
              isSuccess ? "bg-green-800" : "bg-red-800"
            }`}
          >
            {isSuccess ? (
              <Check className="size-7 text-white" />
            ) : (
              <X className="size-7 text-white" />
            )}
          </div>
          <div className="mt-6 text-center text-lg font-bold text-foreground">
            {isSuccess ? "ثبت سفارش موفق" : "ثبت سفارش ناموفق بود"}
          </div>
          <p className="mt-3 max-w-[300px] text-center text-sm leading-6 text-muted-foreground">
            {isSuccess
              ? "با رسیدن قیمت بازار به قیمت هدف، این سفارش به صورت خودکار انجام خواهد شد."
              : result.message}
          </p>

          {isSuccess ? (
            <LimitProformaCard
              metalCode={baseCurrency}
              metalLogoUrl={result.metalLogoUrl}
              className="mt-6"
              isBuy={isBuy}
              asset={currencyLabel(baseCurrency, "طلا")}
              summary={result.summary}
            />
          ) : null}
        </div>

        <div className="relative z-2 mt-6 flex w-full flex-col gap-3">
          {isSuccess ? (
            <Button asChild variant="outline" className="w-full font-medium">
              <Link href={LIMIT_ORDERS_HREF}>
                <History className="size-4" />
                تاریخچه سفارش‌ها
              </Link>
            </Button>
          ) : (
            <Button variant="outline" className="w-full font-medium" onClick={onRetry}>
              <RotateCcw className="size-4" />
              تلاش مجدد
            </Button>
          )}
          <Button asChild className="w-full font-medium">
            <Link href="/">بازگشت به صفحه اصلی</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LimitResult;
