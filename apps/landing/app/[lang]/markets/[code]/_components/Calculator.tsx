"use client";

import { useState } from "react";
import Link from "next/link";

import {
  CurrencyType,
  getContentGetPublicOtcQuoteQueryKey,
  useContentGetPublicOtcQuote,
} from "@nargold/data";
import { Button, cn, Input, Loader2, Skeleton, Tabs, TabsList, TabsTrigger } from "@nargold/uikit";
import { decimalize, normalizeAmountInput } from "@nargold/utils";

import StatefulText from "@/app/[lang]/_components/stateful-text";

type Props = {
  code: string;
};

const Calculator = ({ code }: Props) => {
  const [mode, setMode] = useState<"buy" | "sell">("buy");
  const [activeInput, setActiveInput] = useState<"base" | "quote" | null>(null);
  const [quoteAmount, setQuoteAmount] = useState("");
  const [baseAmount, setBaseAmount] = useState("");

  const {
    data: otc,
    isLoading: isOtcLoading,
    isError: isOtcError,
  } = useContentGetPublicOtcQuote(
    code as CurrencyType,
    CurrencyType.IRR,
    { side: mode === "buy" ? "BUY" : "SELL" },
    {
      query: {
        enabled: !!code,
        retry: false,
        refetchOnWindowFocus: false,
        staleTime: 1000 * 60 * 5,
        throwOnError: false,
        queryKey: getContentGetPublicOtcQuoteQueryKey(code as CurrencyType, CurrencyType.IRR, {
          side: mode === "buy" ? "BUY" : "SELL",
        }),
      },
    },
  );

  const baseDp = otc?.data ? decimalize(otc?.data.base_currency.precision).dp() : 1;
  const quoteDp = otc?.data ? decimalize(otc?.data.quote_currency.precision).dp() : 1;

  const price = otc ? decimalize(otc.data.applied_price).dividedBy(10).abs().toFixed() : 0;

  const handleQuoteAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = normalizeAmountInput(e.target.value, quoteDp);
    if (!v.trim()) {
      setQuoteAmount("");
      setBaseAmount("");
      return;
    }
    if (activeInput === "quote") {
      if (price !== 0 && price !== "") {
        setQuoteAmount(v);
        setBaseAmount(decimalize(v).dividedBy(price).toDP(baseDp).toFixed());
      }
    }
  };

  const handleBaseAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = normalizeAmountInput(e.target.value, baseDp);
    if (!v.trim()) {
      setQuoteAmount("");
      setBaseAmount("");
      return;
    }
    if (activeInput === "base") {
      if (price !== 0 && price !== "") {
        setBaseAmount(v);
        setQuoteAmount(decimalize(price).mul(v).toDP(quoteDp).toFixed());
      }
    }
  };

  return (
    <div className="w-full">
      <Tabs
        value={mode}
        onValueChange={(v) => {
          setMode(v as "buy" | "sell");
          //   setBaseAmount("");
          //   setQuoteAmount("");
        }}
        className="flex w-full flex-col"
        dir="rtl"
      >
        <TabsList className="h-10 w-full rounded-lg bg-secondary p-1">
          <TabsTrigger
            value="buy"
            className={cn(
              "h-full flex-1 rounded-md text-sm font-medium transition-all",
              "data-[state=active]:bg-green-500/20 data-[state=active]:text-green-500 data-[state=active]:shadow-sm",
              "data-[state=inactive]:text-muted-foreground",
            )}
          >
            خرید
          </TabsTrigger>
          <TabsTrigger
            value="sell"
            className={cn(
              "h-full flex-1 rounded-md text-sm font-medium transition-all",
              "data-[state=active]:bg-destructive/20 data-[state=active]:text-destructive data-[state=active]:shadow-sm",
              "data-[state=inactive]:text-muted-foreground",
            )}
          >
            فروش
          </TabsTrigger>
        </TabsList>

        <div
          className={`mt-[26px] flex w-full ${mode === "buy" ? "flex-col" : "flex-col-reverse"} gap-y-6`}
        >
          <div className="w-full">
            <div className="text-sm font-bold text-foreground">مبلغ</div>
            <div className="mt-2 flex h-12 w-full items-center justify-between gap-x-4 rounded-lg bg-black/5 px-4 dark:bg-white/10">
              <Input
                className="flex-1 border-none bg-transparent px-0 text-right"
                dir="ltr"
                inputMode="decimal"
                placeholder="مقدار مورد نظر را وارد کنید"
                value={quoteAmount}
                onChange={handleQuoteAmountChange}
                onFocus={() => {
                  setActiveInput("quote");
                }}
                onBlur={() => {
                  setActiveInput(null);
                }}
                disabled={isOtcError || isOtcLoading}
              />
              <div className="text-xs font-bold text-muted-foreground">تومان</div>
            </div>
          </div>

          <div className="w-full">
            <div className="text-sm font-bold text-foreground">مقدار</div>
            <div className="mt-2 flex h-12 w-full items-center justify-between gap-x-4 rounded-lg bg-black/5 px-4 dark:bg-white/10">
              <Input
                className="flex-1 border-none bg-transparent px-0 text-right"
                dir="ltr"
                inputMode="decimal"
                placeholder="مقدار مورد نظر را وارد کنید"
                value={baseAmount}
                onChange={handleBaseAmountChange}
                onFocus={() => {
                  setActiveInput("base");
                }}
                onBlur={() => {
                  setActiveInput(null);
                }}
                disabled={isOtcError || isOtcLoading}
              />
              <div className="text-xs font-bold text-muted-foreground">گرم</div>
            </div>
          </div>
        </div>

        <div className="mt-[30px] flex w-full flex-row items-center justify-between">
          <div className="flex flex-row items-center gap-x-2">
            {/* TODO/timer */}
            <Loader2 className="size-3 animate-spin" />
            <span className="text-xs font-medium text-muted-foreground">قیمت تقریبی</span>
          </div>
          <div className="flex flex-row items-center gap-x-1">
            <StatefulText className="text-xs font-medium text-muted-foreground">1</StatefulText>
            <span className="text-xs font-medium text-muted-foreground">گرم =</span>

            {isOtcLoading || isOtcError ? (
              <Skeleton className="h-4 w-[50px] rounded-full" />
            ) : (
              <StatefulText className="text-xs font-medium text-muted-foreground">
                {price}
              </StatefulText>
            )}

            <span className="text-xs font-medium text-muted-foreground">تومان</span>
          </div>
        </div>

        <Link
          href={`${process.env.NEXT_PUBLIC_PANEL_URL ?? ""}/signin?redirect=${encodeURIComponent(`/trade?mode=${mode}&metal_type=${code}`)}`}
          className="mt-4 w-full"
        >
          <Button
            className={cn(
              "h-14 w-full text-primary-foreground",
              mode === "buy" ? "bg-green-500/80" : "bg-destructive/80",
            )}
            disabled={isOtcError || isOtcLoading}
          >
            {mode === "buy" ? "خرید" : "فروش"}
          </Button>
        </Link>
      </Tabs>
    </div>
  );
};

export default Calculator;
