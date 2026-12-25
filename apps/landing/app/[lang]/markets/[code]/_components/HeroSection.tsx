import type { MarketStatsItemOutputDTOV1 } from "@nargold/data";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  ChevronLeft,
  Skeleton,
  TrendingDown,
  TrendingUp,
} from "@nargold/uikit";
import { decimalize, formatDate, formatNumberWithCommas } from "@nargold/utils";

import StatefulText from "@/app/[lang]/_components/stateful-text";
import { LocaleLink } from "@/lib/components/locale-link";

import { fetchMarketStats, fetchPricesAsOf } from "../../_lib/markets-api";
import { CalculatorLazy, MarketHeroSectionChartInfoLazy } from "./client-only";
import MarketHeroSectionBackgroundImage from "./MarketHeroSectionBackgroundImage";

interface Props {
  code: string;
}

const MarketHeroSection = async ({ code }: Props) => {
  const [marketStats, pricesAsOf] = await Promise.all([
    fetchMarketStats(`currency_types=${code}&quote_currency=IRR`),
    fetchPricesAsOf(),
  ]);

  return (
    <section className="relative flex w-full flex-col items-center bg-primary-foreground pt-20 lg:bg-transparent lg:pt-[120px] lg:pb-20">
      <MarketHeroSectionBackgroundImage />
      <div className="absolute top-0 left-0 z-2 hidden h-full w-screen bg-linear-to-b from-background to-transparent lg:block" />

      <div className="relative z-3 mx-auto flex w-full flex-col items-stretch gap-x-4 gap-y-6 px-4 lg:max-w-[1072px] lg:flex-row">
        {/* ------chart----------------- */}
        <div className="flex-1 rounded-3xl border-transparent bg-primary-foreground backdrop-blur-[50px] lg:border lg:p-8 dark:border-muted lg:dark:bg-background/15">
          <ChartAndPrice
            marketStats={marketStats?.items[0]}
            code={code}
            isMarketStatsLoading={false}
            pricesAsOf={pricesAsOf}
          />
        </div>
        {/* -----calculator---------- */}
        <div className="w-full shrink-0 rounded-3xl border-transparent bg-primary-foreground py-4 backdrop-blur-[50px] lg:w-[376px] lg:border lg:p-8 dark:border-muted lg:dark:bg-background/15">
          <h2 className="text-base font-bold text-foreground">
            خرید {marketStats?.items[0]?.currency.persian_name} در نارگلد
          </h2>
          <div className="mt-6 w-full">
            <CalculatorLazy code={code} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default MarketHeroSection;

const ChartAndPrice = ({
  marketStats,
  code,
  isMarketStatsLoading,
  pricesAsOf,
}: {
  marketStats: MarketStatsItemOutputDTOV1 | undefined;
  code: string;
  isMarketStatsLoading: boolean;
  pricesAsOf: string;
}) => {
  const today = pricesAsOf;

  if (isMarketStatsLoading || !marketStats) {
    return <ChartSectionLoading />;
  }

  return (
    <div className="w-full">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <LocaleLink className="text-xs text-foreground" path="">
                پلتفرم طلای آنلاین نارگلد
              </LocaleLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>
            <ChevronLeft className="mx-1 h-4 w-4 text-foreground" />
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <LocaleLink className="text-xs text-foreground" path="markets">
                بازارها
              </LocaleLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>
            <ChevronLeft className="mx-1 h-4 w-4 text-foreground" />
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage className="text-xs text-muted-foreground">
              قیمت {marketStats.currency.persian_name}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>

        <div className="mt-4 flex w-full flex-col gap-y-4 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="text-2xl font-bold text-foreground">
            قیمت {marketStats.currency.persian_name}
          </h1>

          <div className="flex items-center gap-x-1.5">
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-base font-medium" isColorful isPercentage>
                {decimalize(marketStats.change_24h).toDP(2).toFixed()}
              </StatefulText>
              {!decimalize(marketStats.change_24h).isZero() &&
                decimalize(marketStats.change_24h).greaterThan(0) && (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                )}
              {!decimalize(marketStats.change_24h).isZero() &&
                !decimalize(marketStats.change_24h).greaterThan(0) && (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
            </div>
            <StatefulText className="text-2xl font-semibold text-foreground">
              {decimalize(marketStats.price_in_irr).dividedBy(10).toFixed(0)}
            </StatefulText>
            <div className="text-sm font-medium text-muted-foreground">تومان</div>
          </div>
        </div>

        <p className="mt-4 text-sm font-medium text-muted-foreground">
          قیمت {marketStats.currency.persian_name} امروز{" "}
          {formatDate(today, {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
          ، {formatNumberWithCommas(decimalize(marketStats.price_in_irr).dividedBy(10).toFixed(0))}{" "}
          تومان معامله می‌شود. بالاترین قیمت روز {marketStats.currency.persian_name}
          {formatNumberWithCommas(
            decimalize(marketStats.high_24h).dividedBy(10).toFixed(0) ?? "",
          )}{" "}
          تومان و در پایین‌ترین قیمت{" "}
          {formatNumberWithCommas(decimalize(marketStats.low_24h).dividedBy(10).toFixed(0) ?? "")}{" "}
          تومان بوده است.
        </p>

        <MarketHeroSectionChartInfoLazy code={code} />
      </Breadcrumb>
    </div>
  );
};

const ChartSectionLoading = () => {
  return (
    <div className="w-full">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <Skeleton className="h-4 w-16 rounded-full" />
          </BreadcrumbItem>
          <BreadcrumbSeparator>
            <Skeleton className="h-4 w-4 rounded-full" />
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <Skeleton className="h-4 w-16 rounded-full" />
          </BreadcrumbItem>
          <BreadcrumbSeparator>
            <Skeleton className="h-4 w-4 rounded-full" />
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <Skeleton className="h-4 w-16 rounded-full" />
          </BreadcrumbItem>
        </BreadcrumbList>

        <div className="mt-4 flex w-full flex-col gap-y-4 lg:flex-row lg:items-center lg:justify-between">
          <Skeleton className="h-9 w-[200px] rounded-full" />

          <div className="flex items-center gap-x-1.5">
            <Skeleton className="h-6 w-[50px] rounded-full" />
            <Skeleton className="h-8 w-32 rounded-full" />
          </div>
        </div>

        <Skeleton className="mt-4 h-10 w-full" />

        <div className="mt-6 h-[110px] w-full lg:mt-5 lg:h-[158px]">
          <Skeleton className="h-full w-full rounded-lg" />
        </div>
        <div className="mt-4 flex items-center justify-center gap-x-2 lg:mt-6 lg:gap-x-4">
          <Skeleton className="h-5 w-24 rounded-full" />
          <div className="h-3.5 w-px bg-muted" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <div className="mt-5 flex items-center justify-center gap-x-2 lg:mt-7">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-10 w-20 rounded-lg" />
          ))}
        </div>
      </Breadcrumb>
    </div>
  );
};
