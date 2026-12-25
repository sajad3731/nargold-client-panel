"use client";

import { useMemo, useState } from "react";

import { usePricesGetCurrencySparkline, type CurrencyType } from "@nargold/data";
import { Button, Skeleton, useTheme } from "@nargold/uikit";
import {
  Area,
  AreaChart,
  ChartTooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "@nargold/uikit/chart";
import { decimalize, formatDate, formatNumberWithCommas } from "@nargold/utils";

import StatefulText from "@/app/[lang]/_components/stateful-text";

const timeList = [
  {
    value: 1,
    label: "1 روز",
  },
  {
    value: 7,
    label: "7 روز",
  },
  {
    value: 14,
    label: "14 روز",
  },
  {
    value: 30,
    label: "30 روز",
  },
];

const MarketHeroSectionChartInfo = ({ code }: { code: string }) => {
  const [activeTime, setActiveTime] = useState(1);
  const { theme } = useTheme();

  const {
    data: chartData,
    isLoading: isChartDataLoading,
    isError: isChartDataError,
  } = usePricesGetCurrencySparkline(code as CurrencyType, {
    days: activeTime,
    interval: activeTime === 1 ? "HOURLY" : "DAILY",
  });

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

  return (
    <div className="w-full">
      <div className="mt-6 h-[110px] w-full lg:mt-5 lg:h-[158px]">
        {isChartDataError && <div className="h-full w-full rounded-xl bg-muted/40" aria-hidden />}
        {!isChartDataError && isChartDataLoading && <Skeleton className="h-full w-full" />}
        {!isChartDataError && !isChartDataLoading && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={formatedChartData} margin={{ top: 15, right: 0, left: 0, bottom: 0 }}>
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
      <div className="mt-4 flex items-center justify-center gap-x-2 lg:mt-6 lg:gap-x-4">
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
      <div className="mt-5 flex items-center justify-center gap-x-2 lg:mt-7">
        {timeList.map((item) => (
          <Button
            className={`h-8 w-16 hover:bg-secondary/50 lg:h-10 lg:w-20 ${activeTime === item.value ? "bg-secondary text-primary" : "bg-transparent text-muted-foreground"}`}
            onClick={() => {
              setActiveTime(item.value);
            }}
            key={item.value}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default MarketHeroSectionChartInfo;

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
