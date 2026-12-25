"use client";

import { useCallback, useEffect, useState } from "react";
import { notFound, useSearchParams } from "next/navigation";

import {
  CurrencyType,
  TradeSideType,
  useOtcGetQuoteNormalized,
  useOtcListQuotesForBaseNormalized,
  type OtcGetQuoteResponseNormalized,
} from "@nargold/data";

import { FeatureGuard } from "@/components/features";
import { useProfileUser } from "@/components/profile";
import { useExpiryRefresh } from "@/lib/hooks/use-expiry-refresh";

import ConfirmDetails from "./_components/ConfirmDetails";
import LimitTrade from "./_components/limit/LimitTrade";
import MainBox from "./_components/MainBox";
import {
  buildTradeHref,
  parseTradeOrderType,
  replaceTradeHref,
  TRADE_ORDER_TYPE_PARAM,
} from "./_components/order-type";

export interface UnitOption {
  label: string;
  value: string;
  name: string;
}

const unitOptions: UnitOption[] = [
  {
    label: "نمایش به تومان",
    value: "TMN",
    name: "تومان",
  },
  {
    label: "نمایش به گرم",
    value: "GRAM",
    name: "گرم",
  },
];

const Page = () => {
  const searchParams = useSearchParams();
  const orderType = parseTradeOrderType(searchParams.get(TRADE_ORDER_TYPE_PARAM));
  return orderType === "limit" ? <LimitTrade /> : <MarketTrade />;
};

const MarketTrade = () => {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");
  const metalType = searchParams.get("metal_type");

  const [step, setStep] = useState<"FORM" | "CONFIRM">("FORM");
  const [activeUnit, setActiveUnit] = useState(unitOptions[0]);
  const [amount, setAmount] = useState("");
  const [discountCode, setDiscountCode] = useState("");

  const { userUuid } = useProfileUser();

  // Normalize missing query params after render, in place (see `replaceTradeHref`).
  useEffect(() => {
    if (!mode || !metalType) replaceTradeHref(buildTradeHref({ mode, metalType }));
  }, [mode, metalType]);

  // Every entry into the flow starts from a blank form. `changeMode` rewrites
  // this same route's query in place, so React keeps the component mounted across a buy/sell
  // switch and nothing else would clear a half-finished trade; and a user
  // returning from the result screen must never land on the previous amount.
  //
  // A confirm screen is priced for one market + side, and a discount code is
  // validated against that same pair, so switching either has to drop all of
  // it rather than carry figures into a market they were never priced for.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- blank the form on every entry and on a market/side change; relies on the effect re-running when the route is shown again
    setStep("FORM");
    setAmount("");
    setDiscountCode("");
  }, [mode, metalType]);

  const baseCurrency = (metalType ?? "GOLD18") as CurrencyType;
  const side = mode === "sell" ? TradeSideType.SELL : TradeSideType.BUY;

  const quoteQuery = useOtcGetQuoteNormalized(
    userUuid,
    baseCurrency,
    CurrencyType.IRR,
    { side },
    {
      query: {
        enabled: !!userUuid && !!metalType,
        // Explicit short staleTime so the global 60s cache does not mute the
        // expiry-driven refetch below.
        staleTime: 0,
        // Re-entering the page must re-price. Without this the cached quote from
        // the previous visit paints once before the refetch lands.
        refetchOnMount: "always" as const,
        // The quote carries its own `expires_at`, so `useExpiryRefresh` drives
        // re-pricing and this is only a backstop for a payload that somehow
        // arrives without one — without it such a quote would freeze forever.
        refetchInterval: (query: { state: { data?: OtcGetQuoteResponseNormalized } }) =>
          query.state.data?.data?.expires_at ? false : 10_000,
        refetchIntervalInBackground: false,
      },
    },
  );
  const quote = quoteQuery.data?.data;

  // Re-price shortly BEFORE the quote expires, so the replacement lands while
  // the current one is still valid. React Query keeps the previous data during
  // a refetch and `isLoading` stays false, so nothing flashes and no figure
  // disappears — the numbers just update in place.
  const refetchQuote = useCallback(() => {
    void quoteQuery.refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `refetch` identity is stable for a given query key
  }, [quoteQuery.refetch]);

  useExpiryRefresh(quote?.expires_at, refetchQuote);

  // Market config for this base carries the tick sizes that cap how many
  // decimals the user may type (quote_amount_tick_size for Toman input,
  // base_amount_tick_size for gram input). IRR is remapped to TMN on normalize.
  const marketsQuery = useOtcListQuotesForBaseNormalized(userUuid, baseCurrency, {
    query: { enabled: !!userUuid && !!metalType },
  });
  const market =
    marketsQuery.data?.data.quotes.find((q) => q.quote_currency.code === "TMN") ??
    marketsQuery.data?.data.quotes[0];

  // Guarded after every hook call: an invalid `mode` must not change the number
  // of hooks this component runs between renders.
  if (mode && metalType && !(mode === "buy" || mode === "sell")) {
    return notFound();
  }

  const changeSetp = (next: "FORM" | "CONFIRM") => {
    setStep(next);
  };

  const changeMode = (value: string) => {
    replaceTradeHref(buildTradeHref({ mode: value, metalType: baseCurrency }));
  };

  return (
    <FeatureGuard feature="TRADE">
      {step === "FORM" ? (
        <MainBox
          activeUnit={activeUnit}
          mode={mode ?? "buy"}
          setActiveUnit={setActiveUnit}
          changeMode={changeMode}
          unitOptions={unitOptions}
          changeSetp={changeSetp}
          amount={amount}
          setAmount={setAmount}
          quote={quote}
          quoteLoading={quoteQuery.isLoading}
          quoteAmountTickSize={market?.quote_amount_tick_size}
          baseAmountTickSize={market?.base_amount_tick_size}
          baseCurrency={baseCurrency}
          userUuid={userUuid}
        />
      ) : (
        <ConfirmDetails
          changeSetp={changeSetp}
          mode={mode ?? "buy"}
          amount={amount}
          activeUnit={activeUnit}
          quote={quote}
          baseAmountTickSize={market?.base_amount_tick_size}
          refetchQuote={refetchQuote}
          discountCode={discountCode}
          setDiscountCode={setDiscountCode}
          userUuid={userUuid}
          baseCurrency={baseCurrency}
          side={side}
        />
      )}
    </FeatureGuard>
  );
};

export default Page;
