"use client";

import { ChevronLeft } from "lucide-react";

import {
  getContentGetCoinPageBundleQueryKey,
  getContentGetMarketsOverviewQueryKey,
  useContentGetCoinPageBundle,
  useContentGetMarketsOverview,
  type ContentMarketStatsItemOutputDTOV1,
  type CurrencyType,
} from "@nargold/data";
import { decimalize } from "@nargold/utils";

import SmartImage from "@/app/[lang]/_components/SmartImage";
import StatefulText from "@/app/[lang]/_components/stateful-text";
import { LocaleLink } from "@/lib/components/locale-link";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

interface Props {
  code: string;
}

const PriceBoard = ({ code }: Props) => {
  const isMobile = useIsMobile();
  const currencyCode = code as CurrencyType;

  const { data: pagaeBundleData } = useContentGetCoinPageBundle(currencyCode, {
    query: {
      queryKey: getContentGetCoinPageBundleQueryKey(currencyCode),
      enabled: !!code,
      retry: false,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
      throwOnError: false,
    },
  });

  const { data: marketsOverview } = useContentGetMarketsOverview(
    {
      category: pagaeBundleData?.data.coin_slug,
    },
    {
      query: {
        queryKey: getContentGetMarketsOverviewQueryKey({
          category: pagaeBundleData?.data.coin_slug,
        }),
        enabled: !!pagaeBundleData?.data.coin_slug,
        retry: false,
        refetchOnWindowFocus: false,
        staleTime: 1000 * 60 * 5,
        throwOnError: false,
      },
    },
  );

  return (
    <section className="w-full py-10 lg:bg-primary-foreground">
      <div className="mx-auto w-full px-4 lg:max-w-[1072px]">
        <div className="w-full rounded-3xl bg-background lg:p-6">
          <h2 className="text-base font-bold text-foreground">تابلوی قیمت</h2>

          {isMobile ? (
            <Mobile marketsOverview={marketsOverview?.data.stats.items ?? []} />
          ) : (
            <Desktop marketsOverview={marketsOverview?.data.stats.items ?? []} />
          )}
        </div>
      </div>
    </section>
  );
};

export default PriceBoard;

const Desktop = ({ marketsOverview }: { marketsOverview: ContentMarketStatsItemOutputDTOV1[] }) => {
  return (
    <div className="mt-6 w-full">
      {/* ----table-header------- */}
      <div className="flex w-full items-center gap-x-3">
        <div className="w-[190px] shrink-0 text-sm font-medium text-muted-foreground">عنوان</div>
        <div className="flex-1 text-center text-sm font-medium text-muted-foreground">
          قیمت زنده
        </div>
        <div className="flex-1 text-center text-sm font-medium text-muted-foreground">کمترین</div>
        <div className="flex-1 text-center text-sm font-medium text-muted-foreground">بیشترین</div>
        <div className="w-[100px] shrink-0 text-center text-sm font-medium text-muted-foreground">
          تغییرات امروز
        </div>
      </div>

      {/* ----table-body-------------- */}
      <div className="mt-2 w-full">
        {marketsOverview.map((item) => (
          <LocaleLink
            path={`markets/${item.currency.code.toLowerCase()}`}
            key={item.currency.code}
            className="flex w-full cursor-pointer items-center gap-x-3 border-b border-border py-6 last:border-none"
          >
            <div className="flex w-[190px] shrink-0 items-center gap-x-2">
              <div className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full">
                <SmartImage
                  src={item.currency.logo_url}
                  width={24}
                  height={24}
                  alt="coin-logo"
                  className="h-full w-full"
                />
              </div>
              <div className="text-xs font-bold text-foreground">{item.currency.persian_name}</div>
            </div>
            <div className="flex flex-1 items-center justify-center gap-x-1 text-center text-sm font-medium text-foreground">
              <StatefulText>{decimalize(item.price_in_irr).dividedBy(10).toFixed(0)}</StatefulText>
              <span>تومان</span>
            </div>
            <div className="flex flex-1 items-center justify-center gap-x-1 text-center text-sm font-medium text-foreground">
              <StatefulText>{decimalize(item.low_24h).dividedBy(10).toFixed(0)}</StatefulText>
              <span>تومان</span>
            </div>
            <div className="flex flex-1 items-center justify-center gap-x-1 text-center text-sm font-medium text-foreground">
              <StatefulText>{decimalize(item.high_24h).dividedBy(10).toFixed(0)}</StatefulText>
              <span>تومان</span>
            </div>
            <div className="flex w-[100px] shrink-0 items-center justify-center">
              <StatefulText className="text-sm font-bold" isColorful isPercentage showPlusIcon>
                {decimalize(item.change_24h).toDP(2).toFixed()}
              </StatefulText>
            </div>
          </LocaleLink>
        ))}
      </div>
    </div>
  );
};

const Mobile = ({ marketsOverview }: { marketsOverview: ContentMarketStatsItemOutputDTOV1[] }) => {
  return (
    <div className="mt-4 w-full">
      {/* ----list-header------- */}
      <div className="flex w-full items-center gap-x-2">
        <div className="flex-1 text-xs font-normal text-muted-foreground">عنوان</div>
        <div className="flex-1 pl-5 text-end text-xs font-normal text-muted-foreground">
          قیمت و تغییرات 24 ساعت
        </div>
      </div>
      {/* ----list-body------- */}
      <div className="mt-2 w-full">
        {marketsOverview.map((item) => (
          <LocaleLink
            path={`markets/${item.currency.code.toLowerCase()}`}
            key={item.currency.code}
            className="flex w-full items-center gap-x-2 border-b border-border py-6 last:border-none"
          >
            <div className="flex flex-1 items-center gap-x-2">
              <div className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full">
                <SmartImage
                  src={item.currency.logo_url}
                  width={24}
                  height={24}
                  alt="coin-logo"
                  className="h-full w-full"
                />
              </div>
              <div className="text-xs font-bold text-foreground">{item.currency.persian_name}</div>
            </div>

            <div className="flex flex-1 items-center justify-end gap-x-1.5">
              <StatefulText className="text-xs font-normal" isColorful isPercentage showPlusIcon>
                {decimalize(item.change_24h).toDP(2).toFixed()}
              </StatefulText>
              <StatefulText className="text-xs font-medium text-foreground">
                {decimalize(item.price_in_irr).dividedBy(10).toFixed(0)}
              </StatefulText>
              <div className="text-xs font-normal text-muted-foreground">تومان</div>
              <ChevronLeft className="h-5 w-5 text-muted-foreground" />
            </div>
          </LocaleLink>
        ))}
      </div>
    </div>
  );
};
