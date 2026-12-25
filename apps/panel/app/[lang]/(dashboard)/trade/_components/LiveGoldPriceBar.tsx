"use client";

import { usePricesGetMarketStatsNormalized } from "@nargold/data";
import { GoldsIcon } from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import StatefulText from "@/components/stateful-text/StatefulText";
import { MARKET_STATS_LIVE_QUERY } from "@/lib/api/live-query-options";

import { currencyLabel } from "./trade-math";

interface Props {
  /** Base currency code to show the live price for (defaults to gold). */
  currencyCode?: string;
}

const LiveGoldPriceBar = ({ currencyCode = "GOLD18" }: Props) => {
  const marketStatsQuery = usePricesGetMarketStatsNormalized(undefined, {
    query: MARKET_STATS_LIVE_QUERY,
  });
  const item = marketStatsQuery.data?.data.items.find((i) => i.currency.code === currencyCode);
  const change = item?.change_24h;
  const isDown = change != null && decimalize(change).lt(0);
  const name = item?.currency.persian_name ?? currencyLabel(currencyCode, "طلا");

  return (
    <div
      className={`w-full py-2.5 ${currencyCode !== "GOLD18" ? "bg-neutral-400/20" : "bg-brand/20"} lg:bg-zinc-100 lg:dark:bg-zinc-800`}
    >
      <div className="mx-auto flex w-full max-w-[500px] items-center justify-between px-4">
        <div className="flex items-center gap-x-1.5">
          <GoldsIcon
            className={`h-4 w-4 ${currencyCode !== "GOLD18" ? "text-neutral-400" : "text-amber-400"}`}
          />
          <div className="text-xs font-medium text-primary">قیمت لحظه‌ای {name}</div>
          {change != null && (
            <div className={`text-xs font-normal ${isDown ? "text-destructive" : "text-success"}`}>
              ({change}%)
            </div>
          )}
        </div>
        <div className="flex items-center gap-x-2">
          <div className="flex items-center gap-x-1">
            <StatefulText className="text-xs font-medium text-primary">
              {item?.price_in_irt}
            </StatefulText>
            <div className="text-[10px] font-medium text-muted-foreground">تومان</div>
          </div>
          <div className="h-2 w-2 rounded-full bg-green-400" />
        </div>
      </div>
    </div>
  );
};

export default LiveGoldPriceBar;
