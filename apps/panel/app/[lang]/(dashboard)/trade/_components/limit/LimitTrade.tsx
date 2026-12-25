"use client";

import { useEffect, useState } from "react";
import { notFound, useSearchParams } from "next/navigation";

import {
  AccountType,
  CurrencyType,
  getApiErrorMessage,
  TradeSideType,
  useLedgerGetUserBalanceNormalized,
  useOtcGetLimitOrderParamsNormalized,
} from "@nargold/data";
import { cn } from "@nargold/uikit";

import { FeatureGuard } from "@/components/features";
import { useProfileUser } from "@/components/profile";

import LiveGoldPriceBar from "../LiveGoldPriceBar";
import { buildTradeHref, replaceTradeHref, resolveLimitMetal } from "../order-type";
import { TRADE_CONTENT_OFFSET_CLASS, TRADE_FRAME_CLASS } from "../trade-layout";
import { TradeTypeTabs } from "../TradeTypeSwitcher";
import type { LimitUnit } from "./limit-math";
import LimitConfirm from "./LimitConfirm";
import LimitForm from "./LimitForm";
import LimitInfo, { LimitIntro } from "./LimitInfo";
import LimitResult, { type LimitResultState } from "./LimitResult";

/** Live current price on the form; the band and the fee terms follow it. */
const PARAMS_REFRESH_MS = 30_000;

type Step = "FORM" | "CONFIRM" | "RESULT";

const LimitTrade = () => {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") === "sell" ? "sell" : "buy";
  const rawMode = searchParams.get("mode");
  const rawMetal = searchParams.get("metal_type");
  const baseCurrency = resolveLimitMetal(rawMetal);
  const isBuy = mode === "buy";
  const side = isBuy ? TradeSideType.BUY : TradeSideType.SELL;

  const { userUuid } = useProfileUser();

  // Keep the URL on the metal actually traded, so the market/limit switch and
  // the side tabs carry it (a SILVER925 or missing metal becomes SILVER999 /
  // GOLD18). Navigation after render, never during it.
  useEffect(() => {
    if (rawMetal === baseCurrency) return;
    replaceTradeHref(buildTradeHref({ mode: rawMode, metalType: baseCurrency, type: "limit" }));
  }, [rawMetal, rawMode, baseCurrency]);

  const [step, setStep] = useState<Step>("FORM");
  const [limitPrice, setLimitPrice] = useState("");
  const [amount, setAmount] = useState("");
  const [unit, setUnit] = useState<LimitUnit>(isBuy ? "TMN" : "GRAM");
  const [discountCode, setDiscountCode] = useState("");
  const [result, setResult] = useState<LimitResultState | null>(null);

  // Same contract as the market form: every entry, and every market/side
  // switch, starts from a blank form. A price and an amount entered for one
  // side are never carried into the other.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- blank the form on every entry and on a market/side change; relies on the effect re-running when the route is shown again
    setStep("FORM");
    setLimitPrice("");
    setAmount("");
    setUnit(mode === "buy" ? "TMN" : "GRAM");
    setDiscountCode("");
    setResult(null);
  }, [mode, baseCurrency]);

  const paramsQuery = useOtcGetLimitOrderParamsNormalized(
    userUuid,
    baseCurrency,
    CurrencyType.IRR,
    { side },
    {
      query: {
        enabled: !!userUuid,
        refetchInterval: PARAMS_REFRESH_MS,
        refetchIntervalInBackground: false,
      },
    },
  );
  const params = paramsQuery.data?.data;

  // Buy blocks Toman (IRR account); sell blocks the metal (base account).
  const balanceQuery = useLedgerGetUserBalanceNormalized(
    userUuid,
    isBuy ? CurrencyType.IRR : baseCurrency,
    AccountType.TRADE,
    { query: { enabled: !!userUuid } },
  );
  const available = balanceQuery.isPending ? undefined : balanceQuery.data?.data.available;

  if (rawMode != null && rawMode !== "buy" && rawMode !== "sell") {
    return notFound();
  }

  const backToForm = () => {
    setResult(null);
    setStep("FORM");
  };

  return (
    <FeatureGuard feature="TRADE">
      {step === "FORM" && (
        <div className="w-full pb-4 lg:pb-10">
          <LiveGoldPriceBar currencyCode={baseCurrency} />
          <div className={TRADE_FRAME_CLASS}>
            <TradeTypeTabs current="limit" />
            <div
              className={cn(
                "flex w-full flex-col lg:flex-row lg:items-start lg:gap-10",
                TRADE_CONTENT_OFFSET_CLASS,
              )}
            >
              <div className="w-full lg:w-[420px] lg:shrink-0">
                <LimitForm
                  mode={mode}
                  baseCurrency={baseCurrency}
                  params={params}
                  paramsLoading={paramsQuery.isLoading}
                  paramsError={
                    paramsQuery.isError
                      ? getApiErrorMessage(
                          paramsQuery.error,
                          "fa",
                          "دریافت اطلاعات بازار ناموفق بود.",
                        )
                      : undefined
                  }
                  retryParams={() => void paramsQuery.refetch()}
                  available={available}
                  limitPrice={limitPrice}
                  setLimitPrice={setLimitPrice}
                  amount={amount}
                  setAmount={setAmount}
                  unit={unit}
                  setUnit={setUnit}
                  onSubmit={() => setStep("CONFIRM")}
                />
              </div>
              <LimitIntro baseCurrency={baseCurrency} />
            </div>
            <LimitInfo baseCurrency={baseCurrency} />
          </div>
        </div>
      )}

      {step === "CONFIRM" && params && (
        <LimitConfirm
          mode={mode}
          baseCurrency={baseCurrency}
          side={side}
          userUuid={userUuid}
          params={params}
          limitPrice={limitPrice}
          amount={amount}
          unit={unit}
          walletAvailable={isBuy ? available : undefined}
          discountCode={discountCode}
          setDiscountCode={setDiscountCode}
          onBack={backToForm}
          onResult={(next) => {
            setResult(next);
            setStep("RESULT");
          }}
        />
      )}

      {step === "RESULT" && result && (
        <LimitResult mode={mode} baseCurrency={baseCurrency} result={result} onRetry={backToForm} />
      )}
    </FeatureGuard>
  );
};

export default LimitTrade;
