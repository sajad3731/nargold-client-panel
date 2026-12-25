"use client";

/**
 * Client leaf that owns viewport branching for wallet.
 * Keeps wallet/page.tsx as a Server Component while still loading only one
 * heavy tree (mobile or desktop) via next/dynamic.
 *
 * Page-level fallbacks compose the same structural skeletons used by the
 * section-level dynamic imports, mirroring WalletMobile/WalletDesktop layout
 * so chunk-load → section-loading → data never shifts layout.
 */
import dynamic from "next/dynamic";

import { Skeleton } from "@nargold/uikit";

import { BannerSkeleton } from "@/app/[lang]/_components/dashboard/BannerSkeleton";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

import { AssetsSkeleton } from "./AssetsSkeleton";
import { ChangesChartSkeleton } from "./ChangesChartSkeleton";

/** Mirrors TotalBalanceCard's wrapper paddings and content line heights. */
function TotalBalanceCardSkeleton() {
  return (
    <div className="w-full bg-background pt-8 pb-1 lg:h-full lg:rounded-3xl lg:px-8 lg:py-10">
      <div className="mx-auto w-fit lg:mx-0">
        <Skeleton className="h-5 w-32 rounded-full" />
      </div>
      <div className="mt-3 flex w-full flex-col items-center lg:flex-row lg:justify-between">
        <Skeleton className="h-9 w-28 rounded-full" />
        <div className="mt-3 flex items-center gap-x-2.5 lg:mt-0">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-9 rounded-full" />
        </div>
      </div>
      <div className="mt-8 hidden lg:block">
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    </div>
  );
}

/** Full-width strip matching LivePriceBar's mobile/desktop row heights. */
function LivePriceBarSkeleton() {
  return <Skeleton className="h-9 w-full rounded-none lg:h-10" />;
}

function WalletMobileSkeleton() {
  return (
    <div className="w-full pb-4">
      <LivePriceBarSkeleton />
      <TotalBalanceCardSkeleton />
      <div className="mt-6 w-full">
        <ChangesChartSkeleton />
      </div>
      <div className="mt-6 w-full px-4">
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
      <div className="mt-6 w-full px-4">
        <BannerSkeleton />
      </div>
      <div className="mt-6 w-full px-4">
        <AssetsSkeleton />
      </div>
    </div>
  );
}

function WalletDesktopSkeleton() {
  return (
    <div className="w-full max-w-[100vw] overflow-x-hidden pb-[88px] lg:pb-10">
      <LivePriceBarSkeleton />
      <div className="mx-auto w-full max-w-[1072px] px-4 pt-6">
        <div className="flex w-full items-stretch gap-x-4">
          <div className="flex-1">
            <TotalBalanceCardSkeleton />
          </div>
          <div className="w-[400px]">
            <ChangesChartSkeleton />
          </div>
        </div>
        <div className="mt-6 w-full">
          <BannerSkeleton />
        </div>
        <div className="mt-6 w-full">
          <AssetsSkeleton />
        </div>
      </div>
    </div>
  );
}

const WalletMobile = dynamic(() => import("./WalletMobile"), {
  ssr: false,
  loading: () => <WalletMobileSkeleton />,
});

const WalletDesktop = dynamic(() => import("./WalletDesktop"), {
  ssr: false,
  loading: () => <WalletDesktopSkeleton />,
});

export function WalletResponsiveContent() {
  const isMobile = useIsMobile();
  return isMobile ? <WalletMobile /> : <WalletDesktop />;
}
