"use client";

import React from "react";
import dynamic from "next/dynamic";

import { BannerSkeleton } from "@/app/[lang]/_components/dashboard/BannerSkeleton";

import LivePriceBar from "../../../_components/LivePriceBar";
import { AssetsSkeleton } from "./AssetsSkeleton";
import { ChangesChartSkeleton } from "./ChangesChartSkeleton";
import TotalBalanceCard from "./TotalBalanceCard";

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

const WalletDesktop = () => {
  return (
    <div className="w-full max-w-[100vw] overflow-x-hidden pb-[88px] lg:pb-10">
      <LivePriceBar />
      <div className="mx-auto w-full max-w-[1072px] px-4 pt-6">
        <div className="flex w-full items-stretch gap-x-4">
          <div className="flex-1">
            <TotalBalanceCard />
          </div>
          <div className="w-[400px]">
            <ChangesChart />
          </div>
        </div>
        <div className="mt-6 w-full">
          <BannerCarousel uiComponentType="WALLET" />
        </div>
        <div className="mt-6 w-full">
          <Assets />
        </div>
      </div>
    </div>
  );
};

export default WalletDesktop;
