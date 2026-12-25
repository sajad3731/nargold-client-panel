"use client";

import { useEffect, useState } from "react";

import { CurrencyType, usePricesGetMarketStatsNormalized } from "@nargold/data";
import { GoldsIcon } from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import StatefulText from "@/components/stateful-text/StatefulText";
import { MARKET_STATS_LIVE_QUERY } from "@/lib/api/live-query-options";
import { useFeatureDisabled } from "@/lib/features";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

const LivePriceBar = () => {
  const isMobile = useIsMobile();
  // CURRENCY_PRICE gates the live prices; WALLET_PNL gates the 24h change %.
  const { isGated: priceGated } = useFeatureDisabled("CURRENCY_PRICE");
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");
  const marketStatsQuery = usePricesGetMarketStatsNormalized(undefined, {
    query: MARKET_STATS_LIVE_QUERY,
  });
  const items = marketStatsQuery.data?.data.items ?? [];
  const goldItem = items.find((item) => item.currency.code === CurrencyType.GOLD18);
  const silverItem = items.find((item) => item.currency.code === CurrencyType.SILVER999);

  const [activeMarket, setActiveMarket] = useState<CurrencyType>(CurrencyType.GOLD18);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveMarket((prev) => (prev === CurrencyType.GOLD18 ? "SILVER999" : "GOLD18"));
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {isMobile ? (
        <div className="flex w-full overflow-hidden">
          <div
            className={`flex w-full shrink-0 items-center justify-between bg-brand/20 px-4 py-2 transition-transform duration-300 ${activeMarket === CurrencyType.GOLD18 ? "" : "translate-x-full"}`}
          >
            <div className="flex items-center gap-x-1">
              <GoldsIcon className="h-4 w-6 text-brand" />
              <div className="text-xs font-normal text-primary">قیمت لحظه‌ای طلا </div>
              <ChangePercent value={pnlGated ? null : goldItem?.change_24h} />
            </div>
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-sm font-normal text-primary">
                {priceGated ? undefined : goldItem?.price_in_irt}
              </StatefulText>
              <div className="text-xs font-medium text-muted-foreground">تومان</div>
            </div>
          </div>
          <div
            className={`flex w-full shrink-0 items-center justify-between bg-neutral-400/20 px-4 py-2 transition-transform duration-300 ${activeMarket === CurrencyType.SILVER999 ? "translate-x-full" : ""}`}
          >
            <div className="flex items-center gap-x-1">
              <GoldsIcon className="h-4 w-6 text-neutral-400" />
              <div className="text-xs font-normal text-primary">قیمت لحظه‌ای نقره </div>
              <ChangePercent value={pnlGated ? null : silverItem?.change_24h} />
            </div>
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-sm font-normal text-primary">
                {priceGated ? undefined : silverItem?.price_in_irt}
              </StatefulText>
              <div className="text-xs font-medium text-muted-foreground">تومان</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex w-full items-center justify-center gap-x-8 bg-zinc-100 py-2.5 dark:bg-zinc-800">
          <div className="flex items-center gap-x-1.5">
            <div className="h-1.5 w-1.5 rounded-full bg-green-400" />
            <div className="text-xs font-normal text-primary">قیمت لحظه‌ای خرید ۱ گرم:</div>
          </div>

          <div className="flex items-center gap-x-2">
            <div className="flex items-center gap-x-1">
              <GoldsIcon className="h-4 w-6 text-brand" />
              <div className="text-xs font-normal text-primary">طلا</div>
              <StatefulText className="text-sm font-normal text-primary">
                {priceGated ? undefined : goldItem?.price_in_irt}
              </StatefulText>
              <div className="text-xs font-medium text-muted-foreground">تومان</div>
            </div>
            <ChangePercent value={pnlGated ? null : goldItem?.change_24h} />
          </div>

          <div className="flex items-center gap-x-2">
            <div className="flex items-center gap-x-1">
              <GoldsIcon className="h-4 w-6 text-neutral-400" />
              <div className="text-xs font-normal text-primary">نقره</div>
              <StatefulText className="text-sm font-normal text-primary">
                {priceGated ? undefined : silverItem?.price_in_irt}
              </StatefulText>
              <div className="text-xs font-medium text-muted-foreground">تومان</div>
            </div>
            <ChangePercent value={pnlGated ? null : silverItem?.change_24h} />
          </div>
        </div>
      )}
    </>
  );
};

export default LivePriceBar;

const ChangePercent = ({ value }: { value?: string | null }) => {
  if (value == null) return null;
  const isDown = decimalize(value).lt(0);
  return (
    <div
      className={`text-xs font-normal ${isDown ? "text-destructive" : "text-success"}`}
      style={{ direction: "ltr" }}
    >
      ({value}%)
    </div>
  );
};
