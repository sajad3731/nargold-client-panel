"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, SquareActivity, TrendingDown, TrendingUp } from "lucide-react";

import {
  CurrencyType,
  usePricesGetCurrencySparkline,
  usePricesGetMarketStatsNormalized,
} from "@nargold/data";
import { Button, pressable, Skeleton, Tabs, TabsList, TabsTrigger, useTheme } from "@nargold/uikit";
import {
  Area,
  AreaChart,
  ChartTooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "@nargold/uikit/components/ui/chart";
import { decimalize, formatDate, formatNumberWithCommas } from "@nargold/utils";

import SmartImage from "../SmartImage";
import StatefulText from "../stateful-text";

const timeList = [
  {
    value: 1,
    label: "روزانه",
  },
  {
    value: 7,
    label: "هفتگی",
  },
  {
    value: 30,
    label: "ماهانه",
  },
];

const PriceSection = () => {
  const [activeAsset, setActiveAsset] = useState<CurrencyType>(CurrencyType.GOLD18);
  const [activeTime, setActiveTime] = useState(1);
  const { theme } = useTheme();

  const {
    data,
    isLoading: isMarketStatsLoading,
    isError: isMarketStatsError,
  } = usePricesGetMarketStatsNormalized({
    page: 1,
    quote_currency: "IRR",
  });

  const {
    data: chartData,
    isLoading: isChartDataLoading,
    isError: isChartDataError,
  } = usePricesGetCurrencySparkline(activeAsset, {
    days: activeTime,
    interval: activeTime === 1 ? "HOURLY" : "DAILY",
  });

  const marketsList = useMemo(() => {
    return (
      data?.data.items.filter((item) =>
        ["GOLD18", "SILVER999", "USDT"].includes(item?.currency.code),
      ) ?? []
    );
  }, [data]);

  useEffect(() => {
    if (marketsList.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- select the first market whenever the list (re)loads
      setActiveAsset(marketsList[0]?.currency.code as CurrencyType);
    }
  }, [marketsList]);

  const activeAssetData = useMemo(() => {
    return marketsList?.find((item) => item?.currency.code === activeAsset);
  }, [marketsList, activeAsset]);

  const formatedChartData = useMemo(() => {
    if (
      isChartDataError ||
      chartData?.data?.candles == null ||
      chartData.data.candles.length === 0
    ) {
      return [];
    }
    return chartData.data.candles.map((item) => {
      return {
        price: decimalize(item.close).dividedBy(10).toNumber(),
        date:
          activeTime === 1
            ? formatDate(item.timestamp, {
                hour: "2-digit",
                minute: "2-digit",
              })
            : formatDate(item.timestamp, {
                day: "2-digit",
                month: "2-digit",
              }),
      };
    });
  }, [chartData, activeTime, isChartDataError]);

  const values = formatedChartData.map((d) => d.price);
  const minValue = values.length > 0 ? Math.min(...values) : 0;
  const maxValue = values.length > 0 ? Math.max(...values) : 0;
  const padding = values.length > 0 ? (maxValue - minValue) * 0.5 : 0;

  if (isMarketStatsError || isMarketStatsLoading) {
    return <Loading />;
  }

  return (
    <section className="w-full pt-12 pb-11 lg:pt-[111px] lg:pb-[133px]">
      <div className="mx-auto flex w-full flex-col justify-between gap-x-10 gap-y-3 px-4 lg:max-w-[1072px] lg:flex-row">
        <div>
          <div className="flex items-center gap-x-2">
            <SquareActivity className="h-5 w-5 text-brand lg:h-6 lg:w-6" />
            <span className="text-xs font-medium text-brand lg:text-sm">قیمت بازار</span>
          </div>
          <h2 className="mt-3 text-xl font-bold text-foreground lg:mt-6 lg:text-3xl">
            قیمت لحظه‌ای و دقیق بازار
          </h2>
          <p className="mt-3 w-full text-xs font-medium text-muted-foreground lg:mt-5 lg:max-w-[420px] lg:text-sm">
            با رصد لحظه‌ای قیمت طلا و نقره، همیشه یک قدم جلوتر از بازار باشید؛ هر تغییر را به فرصتی
            تبدیل کنید و با تصمیم‌های آگاهانه، آینده‌ای مطمئن و طلایی برای خود بسازید.
          </p>
          <div className="mt-8 hidden w-full flex-col gap-2 rounded-2xl bg-neutral-100 p-2 lg:flex lg:max-w-[420px] dark:bg-neutral-900">
            {marketsList?.map((item) => (
              <div
                key={item.currency.code}
                className={`flex w-full cursor-pointer items-center justify-between gap-x-4 rounded-xl p-6 transition-colors duration-500 hover:bg-background/50 ${item.currency.code === activeAsset ? "bg-background" : "bg-transparent"}`}
                {...pressable(() => {
                  setActiveAsset(item.currency.code as CurrencyType);
                })}
              >
                <div className="flex items-center gap-x-2">
                  <SmartImage
                    src={item.currency.logo_url}
                    width={20}
                    height={20}
                    className="h-5 w-5"
                    alt={`asset-logo-${item.currency.code}`}
                  />
                  <div className="text-base font-medium text-foreground">
                    قیمت {item.currency.persian_name}
                  </div>
                </div>
                <div className="flex -translate-x-2 items-center gap-x-2">
                  <div className="text-base font-medium text-muted-foreground">
                    {formatNumberWithCommas(item.price_in_irt)} تومان
                  </div>
                  <ChevronLeft className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            ))}
          </div>
          <Tabs
            value={activeAsset}
            className="mt-8 w-full md:hidden"
            onValueChange={(value) => {
              setActiveAsset(value as CurrencyType);
            }}
          >
            <TabsList className="h-12 w-full bg-neutral-100 dark:bg-neutral-900">
              {marketsList?.map((item) => (
                <TabsTrigger
                  key={item.currency.code}
                  className="h-10 flex-1 shrink-0"
                  value={item.currency.code}
                >
                  قیمت {item.currency.persian_name}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <div className="flex w-full flex-col items-center rounded-3xl border border-border px-4 py-8 lg:max-w-[510px] lg:px-6 lg:py-10 dark:border-muted">
          <div className="text-xs font-medium text-foreground lg:text-sm">
            قیمت لحظه‌ای ۱ {activeAssetData?.currency.code === "USDT" ? "" : "گرم"}{" "}
            {activeAssetData?.currency.persian_name}
          </div>
          <div className="mt-3 flex items-center gap-x-2">
            <div className="flex items-center gap-x-1">
              <StatefulText isPercentage isColorful className="text-xs font-medium lg:text-base">
                {activeAssetData?.change_24h}
              </StatefulText>
              {!decimalize(activeAssetData?.change_24h).isZero() &&
                decimalize(activeAssetData?.change_24h).greaterThan(0) && (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                )}
              {!decimalize(activeAssetData?.change_24h).isZero() &&
                !decimalize(activeAssetData?.change_24h).greaterThan(0) && (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
            </div>
            <StatefulText className="text-lg font-semibold text-foreground lg:text-2xl">
              {activeAssetData?.price_in_irt}
            </StatefulText>
            <div className="text-xs font-medium text-muted-foreground lg:text-sm">تومان</div>
          </div>
          <div className="mt-6 h-[110px] w-full lg:mt-[42px] lg:h-[158px]">
            {isChartDataError && (
              <div className="h-full w-full rounded-xl bg-muted/40" aria-hidden />
            )}
            {!isChartDataError && isChartDataLoading && <Skeleton className="h-full w-full" />}
            {!isChartDataError && !isChartDataLoading && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={formatedChartData}
                  margin={{ top: 8, right: 0, left: 0, bottom: 20 }}
                >
                  <defs>
                    <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FCD434" stopOpacity={0.25} />
                      <stop offset="80%" stopColor="#FCD434" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <XAxis dataKey="date" hide />

                  <YAxis hide domain={[minValue - padding, maxValue + padding]} />

                  <ChartTooltip content={<CustomTooltip />} cursor={false} />

                  <Area
                    type="natural"
                    dataKey="price"
                    stroke="#FCD434"
                    strokeWidth={2}
                    fill="url(#priceGradient)"
                    dot={false}
                    activeDot={{
                      r: 6,
                      fill: theme === "dark" ? "#09090B" : "#FFFFFF",
                      stroke: "#FCD434",
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-2 flex items-center justify-center gap-x-2 lg:mt-6 lg:gap-x-4">
            <div className="flex items-center gap-x-1">
              {isChartDataError || isChartDataLoading ? (
                <Skeleton className="h-5 w-14 rounded-full" />
              ) : (
                <StatefulText className="text-xs font-normal text-foreground lg:text-sm">
                  {maxValue}
                </StatefulText>
              )}
              <div className="text-xs font-normal text-muted-foreground">بیشترین قیمت</div>
            </div>
            <div className="h-3.5 w-px bg-muted" />
            <div className="flex items-center gap-x-1">
              {isChartDataError || isChartDataLoading ? (
                <Skeleton className="h-5 w-14 rounded-full" />
              ) : (
                <StatefulText className="text-xs font-normal text-foreground lg:text-sm">
                  {minValue}
                </StatefulText>
              )}
              <div className="text-xs font-normal text-muted-foreground">کمترین قیمت</div>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-x-2 lg:mt-7">
            {timeList.map((item) => (
              <Button
                key={item.value}
                className={`h-8 w-16 hover:bg-secondary/50 lg:h-10 lg:w-20 ${activeTime === item.value ? "bg-secondary text-primary" : "bg-transparent text-muted-foreground"}`}
                onClick={() => {
                  setActiveTime(item.value);
                }}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PriceSection;

interface TooltipPayload {
  value: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || payload == null || payload.length === 0) return null;

  return (
    <div className="flex flex-col items-center gap-y-2 rounded-xl border border-muted bg-background px-4 py-2 shadow-lg">
      <p className="text-center text-sm font-normal text-foreground">
        {formatNumberWithCommas(payload[0].value)} تومان
      </p>
      <p className="text-center text-xs font-normal text-muted-foreground">{label}</p>
    </div>
  );
}

const Loading = () => {
  return (
    <section className="w-full pt-12 pb-11 lg:pt-[111px] lg:pb-[133px]">
      <div className="mx-auto flex w-full flex-col justify-between gap-x-10 gap-y-3 px-4 lg:max-w-[1072px] lg:flex-row">
        <div>
          <div className="flex items-center gap-x-2">
            <SquareActivity className="h-5 w-5 text-brand lg:h-6 lg:w-6" />
            <span className="text-xs font-medium text-brand lg:text-sm">قیمت بازار</span>
          </div>
          <Skeleton className="mt-3 h-9 w-28 rounded-full lg:mt-6" />
          <Skeleton className="mt-3 h-[60px] w-full rounded-lg lg:mt-5" />
          <div className="mt-8 hidden w-full flex-col gap-2 rounded-2xl bg-neutral-100 p-2 lg:flex lg:w-[420px] dark:bg-neutral-900">
            {[1, 2].map((item) => (
              <div
                key={item}
                className={`flex w-full cursor-pointer items-center justify-between gap-x-4 rounded-xl p-6 transition-colors duration-500 hover:bg-background/50 ${item === 1 ? "bg-background" : "bg-transparent"}`}
              >
                <div className="flex items-center gap-x-2">
                  <Skeleton className="h-5 w-5 rounded-full" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <div className="flex -translate-x-2 items-center gap-x-2">
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="h-6 w-6 rounded-full" />
                </div>
              </div>
            ))}
          </div>
          <Skeleton className="mt-8 h-10 w-full rounded-lg md:hidden" />
        </div>
        <div className="flex w-full flex-col items-center rounded-3xl border border-border px-4 py-8 lg:max-w-[510px] lg:px-6 lg:py-10 dark:border-muted">
          <Skeleton className="h-4 w-28 lg:h-5" />
          <div className="mt-3 flex items-center gap-x-2">
            <div className="flex items-center gap-x-1">
              <Skeleton className="h-4 w-10 rounded-full lg:h-6" />
              <Skeleton className="h-4 w-4 rounded-full" />
            </div>
            <Skeleton className="h-7 w-12 rounded-full lg:h-8" />
          </div>
          <div className="mt-6 h-[110px] w-full lg:mt-[42px] lg:h-[158px]">
            <Skeleton className="h-full w-full rounded-lg" />
          </div>
          <div className="mt-2 flex items-center justify-center gap-x-2 lg:mt-6 lg:gap-x-4">
            <Skeleton className="h-4 w-12 rounded-full lg:h-5" />
            <div className="h-3.5 w-px bg-muted" />
            <Skeleton className="h-4 w-12 rounded-full lg:h-5" />
          </div>
          <div className="mt-5 flex items-center gap-x-2 lg:mt-7">
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-8 w-16 rounded-lg lg:h-10 lg:w-20" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
