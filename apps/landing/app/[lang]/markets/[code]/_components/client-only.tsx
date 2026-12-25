"use client";

import dynamic from "next/dynamic";

import { Skeleton } from "@nargold/uikit";

import { SectionSkeleton } from "../../../_components/section-skeleton";

/** `ssr: false` is only valid inside Client Components under Next.js 16. */

export const CalculatorLazy = dynamic(() => import("./Calculator"), {
  ssr: false,
  loading: () => (
    <div className="w-full space-y-3">
      <Skeleton className="h-12 w-full rounded-lg" />
      <Skeleton className="h-12 w-full rounded-lg" />
      <Skeleton className="h-12 w-full rounded-lg" />
    </div>
  ),
});

export const MarketHeroSectionChartInfoLazy = dynamic(
  () => import("./MarketHeroSectionChartInfo"),
  {
    ssr: false,
    loading: () => (
      <div className="mt-6 h-[110px] w-full animate-pulse rounded-lg bg-muted lg:mt-5 lg:h-[158px]" />
    ),
  },
);

export const MarketDetailLazy = dynamic(() => import("./MarketDetail"), {
  ssr: false,
  loading: () => <SectionSkeleton className="my-8 h-64" />,
});

export const PriceBoardLazy = dynamic(() => import("./PriceBoard"), {
  ssr: false,
  loading: () => <SectionSkeleton className="my-8 h-72" />,
});
