"use client";

import React from "react";

import { useLedgerGetPortfolioHistoryNormalized } from "@nargold/data";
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

import { ApiError } from "@/components/api-error";
import { useProfileUser } from "@/components/profile";
import { useFeatureDisabled } from "@/lib/features";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

import { ChangesChartAreaSkeleton } from "./ChangesChartSkeleton";

const ChangesChart = () => {
  const isMobile = useIsMobile();
  // WALLET_PNL gates the portfolio history chart (empty state when disabled).
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");
  const { userUuid } = useProfileUser();
  const historyQuery = useLedgerGetPortfolioHistoryNormalized(userUuid, undefined, {
    query: { enabled: !!userUuid },
  });

  const chartData = (historyQuery.data?.data.data_points ?? []).map((point) => ({
    date: point.snapshot_date.replace(/^\d{4}\//, ""),
    price: Number(point.total_value_irt),
  }));

  return (
    <div className="relative h-full w-full overflow-hidden rounded-3xl bg-background px-4 lg:px-0 lg:pt-6">
      <div className="hidden w-full px-4 text-sm font-medium text-foreground lg:inline-block">
        تغییرات دارایی
      </div>
      <div className="right-0 bottom-0 h-[150px] w-full lg:absolute lg:h-[200px] lg:px-4">
        {pnlGated && (
          <div className="flex h-full items-center justify-center text-xs font-normal text-muted-foreground">
            داده‌ای برای نمایش وجود ندارد
          </div>
        )}
        {!pnlGated && historyQuery.isLoading && <ChangesChartAreaSkeleton />}
        {!pnlGated && !historyQuery.isLoading && historyQuery.isError && (
          <ApiError
            className="h-full justify-center"
            retryFunction={() => historyQuery.refetch()}
          />
        )}
        {!pnlGated &&
          !historyQuery.isLoading &&
          !historyQuery.isError &&
          chartData.length === 0 && (
            <div className="flex h-full items-center justify-center text-xs font-normal text-muted-foreground">
              داده‌ای برای نمایش وجود ندارد
            </div>
          )}
        {!pnlGated && !historyQuery.isLoading && !historyQuery.isError && chartData.length > 0 && (
          <ResponsiveContainer width="100%" height={isMobile ? 150 : 200}>
            <AreaChart
              data={chartData}
              margin={{
                top: isMobile ? 20 : 20,
                right: 0,
                left: 0,
                bottom: isMobile ? 0 : 20,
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
              {!isMobile && (
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
              )}

              {/*
                Y Axis — hidden, present only to set the domain.

                Recharts defaults a numeric axis to `[0, 'auto']`. Portfolio
                values sit far from zero and move by a small fraction of
                themselves, so anchoring at 0 squashes every real change into a
                flat line at the top of the plot. Pad 10% below the low and 10%
                above the high instead, so the shape of the change is what the
                chart actually shows.
              */}
              <YAxis
                hide
                domain={[(dataMin: number) => dataMin * 0.9, (dataMax: number) => dataMax * 1.1]}
              />

              {/* X Axis */}
              {!isMobile && (
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#94a3b8", fontSize: isMobile ? 8 : 12 }}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                />
              )}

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
                type="basis"
                dataKey="price"
                stroke="#FCD434"
                strokeWidth={2.5}
                fill="url(#priceGradient)"
                dot={false}
                activeDot={{
                  r: 5,
                  fill: "#FCD434",
                  stroke: "#fff",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default ChangesChart;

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
