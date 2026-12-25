"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import {
  SparklineIntervalType,
  usePricesGetCurrencySparklineNormalized,
  usePricesGetMarketStatsNormalized,
  type CurrencyType,
} from "@nargold/data";
import { cn, Skeleton } from "@nargold/uikit";
import { Line, LineChart, ResponsiveContainer, YAxis } from "@nargold/uikit/chart";
import { decimalize } from "@nargold/utils";

import StatefulText from "@/components/stateful-text/StatefulText";
import { MARKET_STATS_LIVE_QUERY } from "@/lib/api/live-query-options";
import { formatPersianWeekday } from "@/lib/datetime/jalali";

import {
  DiagonalMaximizeIcon,
  RingtoneMessageIcon,
  TrendDownIcon,
  TrendUpIcon,
} from "../trade-icons";
import { currencyLabel } from "../trade-math";

const CARD_CLASS =
  "rounded-xl border border-muted bg-zinc-100/40 p-4 backdrop-blur-[4px] dark:bg-zinc-800/40";

/** The live card charts the last week, one point per day. */
const SPARKLINE_PARAMS = { days: 7, interval: SparklineIntervalType.DAILY };

function TomanFigure({
  value,
  className,
}: {
  value: string | null | undefined;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1 text-primary", className)}>
      <StatefulText className="text-2xl leading-8 tracking-[-0.6px]">{value}</StatefulText>
      <span className="text-base leading-6 opacity-60">تومان</span>
    </div>
  );
}

/** Live price, 24h change and the weekly sparkline of the traded metal. */
function LivePriceCard({ baseCurrency, asset }: { baseCurrency: CurrencyType; asset: string }) {
  const marketStatsQuery = usePricesGetMarketStatsNormalized(undefined, {
    query: MARKET_STATS_LIVE_QUERY,
  });
  const sparklineQuery = usePricesGetCurrencySparklineNormalized(baseCurrency, SPARKLINE_PARAMS);

  const item = marketStatsQuery.data?.data.items.find((i) => i.currency.code === baseCurrency);
  const change = item?.change_24h;
  const isDown = change != null && decimalize(change).lt(0);
  const TrendIcon = isDown ? TrendDownIcon : TrendUpIcon;

  const candles = sparklineQuery.data?.data.candles ?? [];
  // Plotted values only; every shown figure stays a decimal string.
  const points = candles.map((candle) => ({ price: Number(candle.close) }));

  return (
    <div className={cn(CARD_CLASS, "flex min-w-0 flex-1 flex-col justify-between gap-4")}>
      <div className="flex w-full items-start gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-col gap-2">
            <p className="text-sm leading-5 text-muted-foreground opacity-80">
              قیمت لحظه‌ای {asset}
            </p>
            {marketStatsQuery.isPending ? (
              <Skeleton className="h-8 w-40 rounded-full" />
            ) : (
              <TomanFigure value={item?.price_in_irt} className="font-medium" />
            )}
          </div>
          {change != null ? (
            <div
              className={cn(
                "flex items-center gap-1",
                isDown ? "text-destructive" : "text-success",
              )}
            >
              <TrendIcon className="size-5" />
              <span className="text-sm leading-5 font-medium" dir="ltr">
                {decimalize(change).abs().toFixed()}%
              </span>
            </div>
          ) : null}
        </div>
        <Link
          href="/"
          aria-label="نمودار کامل قیمت"
          className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
        >
          <DiagonalMaximizeIcon className="size-6" />
        </Link>
      </div>

      <div className="flex w-full flex-col gap-2">
        <div className="h-11 w-full text-foreground">
          {sparklineQuery.isPending ? <Skeleton className="h-full w-full rounded-lg" /> : null}
          {!sparklineQuery.isPending && points.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              {/* Newest day on the left, as the RTL day labels below read. */}
              <LineChart
                data={[...points].reverse()}
                margin={{ top: 2, right: 0, bottom: 2, left: 0 }}
              >
                <YAxis hide domain={["dataMin", "dataMax"]} />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="currentColor"
                  strokeWidth={1}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : null}
        </div>
        <div className="flex w-full items-start justify-between">
          {candles.map((candle) => (
            <span
              key={candle.timestamp}
              className="text-[11px] leading-3 font-medium tracking-[0.22px] text-muted-foreground opacity-50"
            >
              {formatPersianWeekday(candle.timestamp)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * 30-day high / low card.
 *
 * TODO(price-range-api): bind `price` once the backend serves the 30-day
 * high / low; until then the card renders its layout with an empty figure.
 */
function PriceRangeCard({
  title,
  price,
  direction,
}: {
  title: string;
  price: string | null;
  direction: "up" | "down";
}) {
  const Icon = direction === "up" ? TrendUpIcon : TrendDownIcon;
  return (
    <div className={cn(CARD_CLASS, "flex w-full flex-col gap-2")}>
      <div className="flex w-full items-center gap-1">
        <Icon
          className={cn("size-6 shrink-0", direction === "up" ? "text-success" : "text-red-400")}
        />
        <p className="min-w-0 flex-1 text-sm leading-5 text-muted-foreground opacity-80">{title}</p>
      </div>
      <TomanFigure value={price} className="ps-7" />
    </div>
  );
}

/**
 * Price-alert call to action.
 *
 * TODO(price-alert-api): open the alert setup once the backend serves price
 * alerts; until then the button is shown disabled.
 */
function PriceAlertBanner({ onActivate }: { onActivate?: () => void }) {
  return (
    <div className="flex w-full items-center justify-between rounded-xl border border-brand/20 bg-brand/10 p-4">
      <div className="flex items-center gap-2 text-brand">
        <RingtoneMessageIcon className="size-6 shrink-0" />
        <p className="text-sm leading-5 font-medium">
          تنظیم هشدار قیمت؛ از تغییرات بازار جا نمانید!
        </p>
      </div>
      <button
        type="button"
        disabled={onActivate == null}
        onClick={onActivate}
        className="flex items-center gap-2 rounded-lg text-sm leading-5 font-medium text-foreground disabled:cursor-not-allowed"
      >
        فعال‌سازی
        <ArrowLeft className="size-4" />
      </button>
    </div>
  );
}

/** Desktop market widgets beside the limit form: live price, 30-day range, price alert. */
export default function LimitMarketWidgets({ baseCurrency }: { baseCurrency: CurrencyType }) {
  const asset = currencyLabel(baseCurrency, "طلا");
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex w-full items-stretch gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <PriceRangeCard title="بالاترین قیمت ۳۰ روز گذشته" price={null} direction="up" />
          <PriceRangeCard title="پایین‌ترین قیمت ۳۰ روز گذشته" price={null} direction="down" />
        </div>
        <LivePriceCard baseCurrency={baseCurrency} asset={asset} />
      </div>
      <PriceAlertBanner />
    </div>
  );
}
