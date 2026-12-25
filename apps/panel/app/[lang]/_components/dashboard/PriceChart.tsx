"use client";

import React, { useState } from "react";
import { ChartArea, ChevronDown, TrendingDown, TrendingUp } from "lucide-react";

import {
  CurrencyType,
  SparklineIntervalType,
  usePricesGetCurrencySparklineNormalized,
  usePricesGetMarketStatsNormalized,
} from "@nargold/data";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@nargold/uikit";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ChartTooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  type TooltipProps,
} from "@nargold/uikit/chart";
import { decimalize } from "@nargold/utils";

import { ApiError } from "@/components/api-error";
import StatefulText from "@/components/stateful-text/StatefulText";
import { MARKET_STATS_LIVE_QUERY } from "@/lib/api/live-query-options";
import { formatClockTime, formatJalaliMonthDay } from "@/lib/datetime/jalali";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

const assetOptions: {
  value: CurrencyType;
  label: string;
}[] = [
  { label: "طلا", value: CurrencyType.GOLD18 },
  { label: "نقره", value: CurrencyType.SILVER999 },
];

const formatCandleDate = (timestamp: string, activeTime: string) =>
  activeTime === "DAY" ? formatClockTime(timestamp) : formatJalaliMonthDay(timestamp);

const PriceChart = () => {
  const isMobile = useIsMobile();
  const [activeTime, setActiveTime] = useState("DAY");
  const [activeAsset, setActiveAsset] = useState<{
    value: CurrencyType;
    label: string;
  }>(assetOptions[0]);

  const dailySparklineParams = {
    days: activeTime === "WEEK" ? 7 : 30,
    interval: SparklineIntervalType.DAILY,
  };
  const sparklineParams =
    activeTime === "DAY"
      ? { days: 1, interval: SparklineIntervalType.HOURLY }
      : dailySparklineParams;

  const sparklineQuery = usePricesGetCurrencySparklineNormalized(
    activeAsset.value,
    sparklineParams,
  );
  const marketStatsQuery = usePricesGetMarketStatsNormalized(undefined, {
    query: MARKET_STATS_LIVE_QUERY,
  });

  const chartData = (sparklineQuery.data?.data.candles ?? []).map((candle) => ({
    date: formatCandleDate(candle.timestamp, activeTime),
    price: Number(candle.close),
  }));

  const values = chartData.map((d) => d.price);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);

  const statsItem = marketStatsQuery.data?.data.items.find(
    (item) => item.currency.code === activeAsset.value,
  );
  const lastPrice = statsItem?.price_in_irt;
  const change24h = statsItem?.change_24h;
  const longerChange = activeTime === "WEEK" ? statsItem?.change_7d : statsItem?.change_30d;
  const activeChange = activeTime === "DAY" ? change24h : longerChange;
  const longerChangeLabel = activeTime === "WEEK" ? "تغییرات هفتگی" : "تغییرات ماهانه";
  const activeChangeLabel = activeTime === "DAY" ? " تغییرات ۲۴ ساعته" : longerChangeLabel;
  const highPrice = activeTime === "DAY" ? statsItem?.high_24h : maxValue;
  const lowPrice = activeTime === "DAY" ? statsItem?.low_24h : minValue;

  const isLoading = sparklineQuery.isLoading || marketStatsQuery.isLoading;

  return (
    <div className="h-full w-full rounded-2xl border border-muted bg-card p-4 lg:border-none">
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-x-2">
          <ChartArea className="h-6 w-6 text-muted-foreground" />
          <div className="text-sm font-medium text-foreground">نمودار لحظه‌ای قیمت</div>
        </div>

        <div className="flex items-center gap-x-2">
          {!isMobile && <TimeTabs activeTime={activeTime} setActiveTime={setActiveTime} />}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-20">
                {activeAsset.label} <ChevronDown className="h-4 w-4 shrink-0" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-20 bg-card">
              {assetOptions.map((item) => (
                <DropdownMenuItem key={item.value} onClick={() => setActiveAsset(item)}>
                  <div className="w-full cursor-pointer text-center">{item.label}</div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {isMobile && (
        <div className="mt-4 w-full">
          <TimeTabs activeTime={activeTime} setActiveTime={setActiveTime} />
        </div>
      )}

      {!isLoading ? (
        <div className="mt-4 flex flex-col gap-2 lg:mt-5 lg:flex-row lg:items-center">
          <div className="flex items-center gap-x-1">
            <div className="text-xs font-normal text-muted-foreground">
              آخرین قیمت {activeAsset.label}
            </div>
            <StatefulText className="text-sm font-medium text-foreground">{lastPrice}</StatefulText>
            <div className="text-[10px] font-normal text-primary">تومان</div>
          </div>
          <div className="flex items-center gap-x-1">
            <StatefulText className="text-xs font-medium" isPercentage isColorful>
              {activeChange}
            </StatefulText>
            <div className="text-[10px] font-normal text-muted-foreground">{activeChangeLabel}</div>
          </div>
        </div>
      ) : (
        <Skeleton className="mt-4 h-4 w-[200px] rounded-full lg:mt-5" />
      )}

      <div className="mt-3 h-[140px] w-full lg:h-[230px]">
        {sparklineQuery.isError && (
          <ApiError
            className="h-full justify-center"
            retryFunction={() => sparklineQuery.refetch()}
          />
        )}
        {!sparklineQuery.isError && !isLoading && chartData.length === 0 && (
          <div className="flex h-full items-center justify-center text-xs font-normal text-muted-foreground">
            داده‌ای برای نمایش وجود ندارد
          </div>
        )}
        {!sparklineQuery.isError && !(!isLoading && chartData.length === 0) && (
          <Chart chartData={chartData} isMobile={isMobile} isLoading={isLoading} />
        )}
      </div>

      <div className="mt-2 w-full border-t border-muted pt-3">
        {isLoading && <PriceRangeBar price="0" lowPrice="0" highPrice="0" isLoading />}
        {!isLoading && lastPrice != null && lowPrice != null && highPrice != null && (
          <PriceRangeBar price={lastPrice} lowPrice={lowPrice} highPrice={highPrice} />
        )}
        {!isLoading && !(lastPrice != null && lowPrice != null && highPrice != null) && (
          <PriceRangeBar price="0" lowPrice="0" highPrice="0" isLoading />
        )}
      </div>
    </div>
  );
};

export default PriceChart;

const TimeTabs = ({
  activeTime,
  setActiveTime,
}: {
  activeTime: string;
  setActiveTime: React.Dispatch<React.SetStateAction<string>>;
}) => {
  return (
    <Tabs
      value={activeTime}
      onValueChange={(value) => {
        setActiveTime(value);
      }}
      dir="rtl"
      aria-label="active-time-tab"
      className="w-full lg:w-fit"
    >
      <TabsList className="w-full lg:w-fit">
        <TabsTrigger
          value="DAY"
          className={`flex-1 lg:flex-none ${activeTime === "DAY" ? "bg-background text-foreground" : "bg-transparent"}`}
        >
          24 ساعت اخیر
        </TabsTrigger>
        <TabsTrigger
          value="WEEK"
          className={`flex-1 lg:flex-none ${activeTime === "WEEK" ? "bg-background text-foreground" : "bg-transparent"}`}
        >
          هفتگی
        </TabsTrigger>
        <TabsTrigger
          value="MONTH"
          className={`flex-1 lg:flex-none ${activeTime === "MONTH" ? "bg-background text-foreground" : "bg-transparent"}`}
        >
          ماهانه
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
};

const pricePosition = (
  price: number | string,
  lowPrice: number | string,
  highPrice: number | string,
): "center" | "low" | "high" => {
  const mid = decimalize(lowPrice).add(highPrice).dividedBy(2);
  if (decimalize(price).eq(mid)) return "center";
  return decimalize(price).lt(mid) ? "low" : "high";
};

const PRICE_POSITION_CLASS = {
  center: "",
  low: "-translate-x-10 lg:-translate-x-28",
  high: "translate-x-10 lg:translate-x-28",
} as const;

const PriceRangeBar = ({
  price,
  lowPrice,
  highPrice,
  isLoading = false,
}: {
  price: number | string;
  lowPrice: number | string;
  highPrice: number | string;
  isLoading?: boolean;
}) => {
  if (isLoading) {
    return <Skeleton className="h-16 w-full rounded-lg" />;
  }

  return (
    <div className="relative flex h-16 w-full items-center justify-center">
      {/* ---bar-- */}
      <div className="relative z-1 h-[5px] w-full rounded-full bg-linear-to-r from-red-500 to-green-500" />
      {/* ----high-price--- */}
      <div className="absolute right-0 z-2 flex flex-col items-start gap-y-6">
        <div className="text-[10px] font-normal text-muted-foreground">بالاترین قیمت</div>
        <div className="flex translate-y-1 items-center gap-x-1">
          <TrendingUp className="h-3 w-3 text-green-500" />
          <StatefulText className="text-sm font-normal text-green-500">{highPrice}</StatefulText>
          <span className="text-[8px] font-medium text-muted-foreground">تومان</span>
        </div>
      </div>
      {/* ----low-price--- */}
      <div className="absolute left-0 z-2 flex flex-col items-end gap-y-6">
        <div className="text-[10px] font-normal text-muted-foreground">پایین‌ترین قیمت</div>
        <div className="flex translate-y-1 items-center gap-x-1">
          <StatefulText className="text-sm font-normal text-red-500">{lowPrice}</StatefulText>
          <span className="text-[8px] font-medium text-muted-foreground">تومان</span>
          <TrendingDown className="h-3 w-3 text-red-500" />
        </div>
      </div>
      {/* -----price--- */}
      <div
        className={`absolute z-3 flex h-6 flex-col items-center ${PRICE_POSITION_CLASS[pricePosition(price, lowPrice, highPrice)]}`}
      >
        <div className="absolute -top-5 text-[10px] font-normal text-muted-foreground">
          قیمت فعلی
        </div>
        <div className="flex h-6 items-center justify-center rounded-full border border-muted bg-background px-4 shadow-xl">
          <StatefulText className="text-sm font-medium text-primary">{price}</StatefulText>
        </div>
      </div>
    </div>
  );
};

const Chart = ({
  chartData,
  isMobile,
  isLoading = false,
}: {
  chartData: {
    date: string;
    price: number;
  }[];
  isMobile: boolean;
  isLoading?: boolean;
}) => {
  const values = chartData.map((d) => d.price);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const padding = (maxValue - minValue) * 0.5;

  if (isLoading) {
    return <Skeleton className="h-full w-full rounded-lg" />;
  }
  return (
    <ResponsiveContainer width="100%" height={isMobile ? 140 : 230}>
      <AreaChart
        data={chartData}
        margin={{
          top: isMobile ? 5 : 10,
          right: 0,
          left: 0,
          bottom: isMobile ? 5 : 10,
        }}
      >
        {/* Gradient definition */}
        <defs>
          <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FCD434" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#FCD434" stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Grid */}
        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />

        {/* X Axis */}
        <XAxis
          dataKey="date"
          tick={{ fill: "#94a3b8", fontSize: isMobile ? 8 : 12 }}
          axisLine={false}
          tickLine={false}
          dy={8}
        />

        {/* Y Axis */}
        <YAxis
          width={isMobile ? 50 : 60}
          tickMargin={isMobile ? 30 : 50}
          tickFormatter={formatYAxis}
          tick={{ fill: "#94a3b8", fontSize: isMobile ? 8 : 12 }}
          axisLine={false}
          tickLine={false}
          domain={[minValue - padding, maxValue + padding]}
        />

        {/* Tooltip */}
        <ChartTooltip
          content={<CustomTooltip />}
          cursor={{
            stroke: "#FCD434",
            strokeWidth: 1.5,
            strokeDasharray: "4 4",
          }}
        />

        {/* Area */}
        <Area
          type="natural"
          dataKey="price"
          stroke="#FCD434"
          strokeWidth={2.5}
          fill="url(#priceGradient)"
          dot={false}
          activeDot={{ r: 5, fill: "#FCD434", stroke: "#fff", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

// --- Custom Tooltip ---
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (!active || payload == null || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-white/10 bg-muted/90 px-4 py-3 shadow-xl backdrop-blur-md">
      <p className="mb-1 text-xs font-medium text-muted-foreground">{label}</p>
      <p className="text-base font-semibold text-foreground">
        {payload[0].value?.toLocaleString()}
      </p>
    </div>
  );
};

// --- Y-axis formatter ---
const formatYAxis = (value: number) => {
  if (value >= 1000000) return `${decimalize(value).dividedBy(1000000).toDP(1).toFixed()} م`;
  if (value >= 1000) return `${decimalize(value).dividedBy(1000).toDP(1).toFixed()} هزار`;
  return `${value}`;
};
