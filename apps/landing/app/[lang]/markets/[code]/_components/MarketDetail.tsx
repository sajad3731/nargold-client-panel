"use client";

import React, { type ReactNode } from "react";

import { usePricesGetMarketStatsNormalized, type CurrencyType } from "@nargold/data";
import { decimalize, formatDate } from "@nargold/utils";

import StatefulText from "@/app/[lang]/_components/stateful-text";

interface Props {
  code: string;
}

const MarketDetail = ({ code }: Props) => {
  const {
    data: marketStats,
    isError: isMarketStatsError,
    isLoading: isMarketStatsLoading,
  } = usePricesGetMarketStatsNormalized(
    {
      currency_types: [code as CurrencyType],
    },
    {
      query: {
        enabled: !!code,
        retry: false,
        refetchOnWindowFocus: false,
        staleTime: 1000 * 60 * 5,
        throwOnError: false,
      },
    },
  );

  const info = marketStats?.data.items[0];
  const today = new Date().toISOString();

  if (isMarketStatsError) {
    return (
      <section className="w-full py-10 lg:bg-primary-foreground lg:py-[52px]">
        <div className="mx-auto w-full px-4 lg:max-w-[1072px]">
          <div className="min-h-[200px] w-full bg-background lg:rounded-3xl lg:p-6" />
        </div>
      </section>
    );
  }

  return (
    <section className="w-full py-10 lg:bg-primary-foreground lg:py-[52px]">
      <div className="mx-auto w-full px-4 lg:max-w-[1072px]">
        <div className="w-full bg-background lg:rounded-3xl lg:p-6">
          <h2 className="text-base font-bold text-foreground">اطلاعات بازار</h2>

          <div className="flex w-full flex-col flex-wrap gap-x-6 lg:flex-row">
            <MarketDetailItem title="آخرین قیمت">
              <div className="flex items-center gap-x-1">
                <StatefulText>{isMarketStatsLoading ? "-" : info?.price_in_usdt}</StatefulText>
                <span className="text-sm font-medium text-foreground">دلار</span>
              </div>
            </MarketDetailItem>

            <MarketDetailItem title="آخرین بروز رسانی">
              <div className="text-sm font-medium">{formatDate(today)}</div>
            </MarketDetailItem>
            <MarketDetailItem title="تغییرات امروز">
              <StatefulText className="text-sm font-medium" isColorful isPercentage showPlusIcon>
                {decimalize(info?.change_24h).toDP(2).toFixed()}
              </StatefulText>
            </MarketDetailItem>

            <MarketDetailItem title="بالاترین قیمت امروز">
              <div className="flex items-center gap-x-1">
                <StatefulText>{decimalize(info?.high_24h).toFixed()}</StatefulText>
                <span className="text-sm font-medium text-foreground">تومان</span>
              </div>
            </MarketDetailItem>

            <MarketDetailItem title="درصد خلوص (عیار)">
              <div className="flex items-center gap-x-1">
                <StatefulText>-</StatefulText>
                <span className="text-sm font-medium text-foreground">واحد</span>
              </div>
            </MarketDetailItem>

            <MarketDetailItem title="پایین ترین قیمت امروز">
              <div className="flex items-center gap-x-1">
                <StatefulText>{decimalize(info?.low_24h).toFixed()}</StatefulText>
                <span className="text-sm font-medium text-foreground">تومان</span>
              </div>
            </MarketDetailItem>

            <MarketDetailItem title="وزن">
              <div className="flex items-center gap-x-1">
                <StatefulText>1</StatefulText>
                <span className="text-sm font-medium text-foreground">گرم</span>
              </div>
            </MarketDetailItem>

            <MarketDetailItem title="بالاترین قیمت هفته">
              <div className="flex items-center gap-x-1">
                <StatefulText>-</StatefulText>
                <span className="text-sm font-medium text-foreground">تومان</span>
              </div>
            </MarketDetailItem>

            <MarketDetailItem title="قیمت لحظه‌ای دلار" noBorder>
              <div className="flex items-center gap-x-1">
                <StatefulText>-</StatefulText>
                <span className="text-sm font-medium text-foreground">تومان</span>
              </div>
            </MarketDetailItem>

            <MarketDetailItem title="بالاترین قیمت تاریخ" noBorder>
              <div className="flex items-center gap-x-1">
                <StatefulText>-</StatefulText>
                <span className="text-sm font-medium text-foreground">تومان</span>
              </div>
            </MarketDetailItem>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MarketDetail;

const MarketDetailItem = ({
  title,
  children,
  noBorder,
}: {
  title: string;
  children: ReactNode;
  noBorder?: boolean;
}) => {
  return (
    <div
      className={`flex w-full shrink-0 items-center justify-between py-4 lg:w-[calc(50%-12px)] ${noBorder ? "" : "border-b border-border"}`}
    >
      <div className="text-xs font-medium text-muted-foreground">{title}</div>
      {children}
    </div>
  );
};
