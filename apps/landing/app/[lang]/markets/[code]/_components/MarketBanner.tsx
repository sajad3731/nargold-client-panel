import React from "react";
import Image from "next/image";
import Link from "next/link";

import { Button, ChevronLeft } from "@nargold/uikit";

const MarketBanner = () => {
  return (
    <section className="w-full bg-primary-foreground py-10">
      <div className="mx-auto w-full px-4 lg:max-w-[1072px]">
        <div className="relative flex w-full items-center justify-center overflow-hidden rounded-3xl bg-background px-6 py-14 lg:justify-start">
          <Image
            src="/assets/images/markets/markets-single-banner.webp"
            alt="markets-single-banner"
            fill
            className="z-[1] object-cover"
            sizes="(max-width: 1024px) 100vw, 1072px"
            style={{ objectFit: "cover" }}
          />
          {/* ------------content----------- */}
          <div className="relative z-2">
            <h2 className="text-xl font-bold text-white">خرید و فروش نقره و طلای آنلاین</h2>
            <div className="mt-6 flex items-center justify-center gap-x-4 lg:justify-start">
              <Link href={`${process.env.NEXT_PUBLIC_PANEL_URL ?? ""}/signin?redirect=/trade`}>
                <Button className="h-9 w-[100px] bg-brand text-sm font-medium text-primary-foreground hover:bg-amber-400">
                  خرید طلا
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </Link>
              <Link
                href={`${process.env.NEXT_PUBLIC_PANEL_URL ?? ""}/signin?redirect=${encodeURIComponent(`/trade?mode=buy&metal_type=SILVER999`)}`}
              >
                <Button className="h-9 w-[100px] bg-[#FAFAFA] text-sm font-medium text-primary-foreground">
                  خرید نقره
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MarketBanner;
