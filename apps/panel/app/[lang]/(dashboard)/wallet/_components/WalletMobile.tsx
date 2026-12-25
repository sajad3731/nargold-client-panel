"use client";

import React from "react";
import dynamic from "next/dynamic";

import { BannerSkeleton } from "@/app/[lang]/_components/dashboard/BannerSkeleton";
import LivePriceBar from "@/app/[lang]/_components/LivePriceBar";

import { AssetsSkeleton } from "./AssetsSkeleton";
import { ChangesChartSkeleton } from "./ChangesChartSkeleton";
import TotalBalanceCard from "./TotalBalanceCard";
import WalletQuickActions from "./WalletQuickActions";

const ChangesChart = dynamic(() => import("./ChangesChart"), {
  ssr: false,
  loading: () => <ChangesChartSkeleton />,
});

const Assets = dynamic(() => import("./Assets"), {
  ssr: false,
  loading: () => <AssetsSkeleton />,
});

const BannerCarousel = dynamic(() => import("@/app/[lang]/_components/dashboard/Banner"), {
  ssr: false,
  loading: () => <BannerSkeleton />,
});

const WalletMobile = () => {
  return (
    <div className="w-full pb-4">
      <LivePriceBar />
      <TotalBalanceCard />
      <div className="mt-6 w-full">
        <ChangesChart />
      </div>
      <div className="mt-6 w-full px-4">
        <WalletQuickActions />
      </div>
      <div className="mt-6 w-full px-4">
        <BannerCarousel uiComponentType="WALLET" />
      </div>
      <div className="mt-6 w-full px-4">
        <Assets />
      </div>
    </div>
  );
};

export default WalletMobile;
