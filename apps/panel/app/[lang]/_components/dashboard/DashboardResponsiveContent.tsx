"use client";

/**
 * Client leaf for dashboard viewport + KYC branching.
 * Preserves the previous useIsMobile (768px) layout quirks while keeping
 * `(dashboard)/page.tsx` as a Server Component.
 */
import dynamic from "next/dynamic";

import { Skeleton } from "@nargold/uikit";

import { useIsMobile } from "@/lib/hooks/useIsMobile";
import { useKycLevelOneStatus } from "@/lib/kyc";

import LivePriceBar from "../LivePriceBar";
import AssetsBalance from "./AssetsBalance";
import { BannerSkeleton } from "./BannerSkeleton";
import KycCard from "./KycCard";
import { PriceChartSkeleton } from "./PriceChartSkeleton";
import QuickActions from "./QuickActions";
import { ReferralSkeleton } from "./ReferralSkeleton";

const PriceChart = dynamic(() => import("./PriceChart"), {
  ssr: false,
  loading: () => <PriceChartSkeleton />,
});

const BannerCarousel = dynamic(() => import("./Banner"), {
  ssr: false,
  loading: () => <BannerSkeleton />,
});

const Referral = dynamic(() => import("./Referral"), {
  ssr: false,
  loading: () => <ReferralSkeleton />,
});

export function DashboardResponsiveContent() {
  const isMobile = useIsMobile();
  const { status: kycStatus } = useKycLevelOneStatus();
  const isKycLoading = kycStatus === "loading";
  // The card is for users who still have to clear level 1 — not started, or
  // submitted and under review. Approved users get the space for referrals.
  const kycCardStatus = kycStatus === "none" || kycStatus === "pending" ? kycStatus : null;

  return (
    <div className="w-full max-w-[100vw] overflow-x-hidden pb-4 lg:pb-10">
      <LivePriceBar />

      <div className="mx-auto w-full max-w-[1072px] px-4 pt-6">
        <div className="flex w-full flex-col items-stretch gap-x-4 lg:flex-row">
          <div className="w-full shrink-0 lg:w-[400px]">
            <AssetsBalance />
          </div>
          {!isMobile && (
            <div className="flex-1">
              <PriceChart />
            </div>
          )}
        </div>

        {isMobile && kycCardStatus !== null && (
          <div className="mt-6 w-full lg:hidden">
            <KycCard status={kycCardStatus} />
          </div>
        )}

        <QuickActions />
        <BannerCarousel uiComponentType="DASHBOARD" />
        {isMobile && (
          <div className="mt-4 w-full">
            <PriceChart />
          </div>
        )}

        {!isKycLoading ? (
          <div className="mt-6 flex w-full items-stretch gap-x-6">
            {kycCardStatus !== null && (
              <div className="hidden flex-1 lg:block">
                <KycCard status={kycCardStatus} />
              </div>
            )}
            <div className="flex-1">
              <Referral />
            </div>
          </div>
        ) : (
          <Skeleton className="mt-6 h-24 w-full rounded-lg" />
        )}
      </div>
    </div>
  );
}
