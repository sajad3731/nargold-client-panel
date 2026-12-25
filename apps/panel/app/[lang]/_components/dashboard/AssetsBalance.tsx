"use client";

import React, { useCallback, useEffect, useState } from "react";

import { CurrencyType } from "@nargold/data";
import { useLedgerListUserAccountsWithMarkets } from "@nargold/data/hooks/use-normalized";
import { Carousel, CarouselContent, CarouselItem, cn, type CarouselApi } from "@nargold/uikit";

import { ApiError } from "@/components/api-error";
import { useProfileUser } from "@/components/profile";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

import GoldBalance from "./GoldBalance";
import SilverBalance from "./SilverBalance";
import TmnBalance from "./TmnBalance";

const CARDS = [
  { id: "gold", Component: GoldBalance },
  { id: "silver", Component: SilverBalance },
];

const AssetsBalance = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const isMobile = useIsMobile();

  const { userUuid } = useProfileUser();

  const accountsWithStatsQuery = useLedgerListUserAccountsWithMarkets(userUuid, undefined, {
    query: { enabled: !!userUuid },
  });
  const accountsWithStats = accountsWithStatsQuery.data?.data.accounts ?? [];
  // Dashboard summary shows the primary holding per asset: GOLD18, SILVER999,
  // and the cash account (IRR is remapped to "TMN" by the normalizer).
  const goldAccount = accountsWithStats.find((a) => a.currency.code === CurrencyType.GOLD18);
  const silverAccount = accountsWithStats.find((a) => a.currency.code === CurrencyType.SILVER999);
  const tmnAccount = accountsWithStats.find((a) => a.currency.code === "TMN");
  const isLoading = accountsWithStatsQuery.isLoading;

  const onSelect = useCallback(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
  }, [api]);

  useEffect(() => {
    if (!api) return;
    api.on("select", onSelect);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial sync with the embla instance right after subscribing to it
    onSelect();
    return () => {
      api.off("select", onSelect);
    };
  }, [api, onSelect]);

  if (accountsWithStatsQuery.isError) {
    return (
      <div className="w-full rounded-2xl border border-muted bg-card py-6">
        <ApiError retryFunction={() => accountsWithStatsQuery.refetch()} />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-y-2 lg:h-full">
      {!isMobile ? (
        <div className="hidden h-full flex-col justify-between gap-y-2 lg:flex">
          <GoldBalance account={goldAccount} isLoading={isLoading} />
          <SilverBalance account={silverAccount} isLoading={isLoading} />
          <TmnBalance valueInTmn={tmnAccount?.value_in_irt} isLoading={isLoading} />
        </div>
      ) : (
        <div className="flex flex-col gap-y-4 lg:hidden">
          <Carousel
            setApi={setApi}
            opts={{
              align: "start",
              direction: "rtl",
              containScroll: "trimSnaps",
            }}
            className="w-full"
          >
            {/* gap replaces the default item padding; cards no longer fill 100% width */}
            <CarouselContent className="ml-0 items-stretch gap-3">
              <CarouselItem className="basis-[88%] pl-0 *:h-full">
                <GoldBalance account={goldAccount} isLoading={isLoading} />
              </CarouselItem>
              <CarouselItem className="basis-[88%] pl-0 *:h-full">
                <SilverBalance account={silverAccount} isLoading={isLoading} />
              </CarouselItem>
            </CarouselContent>
          </Carousel>

          {/* Dots */}
          <div className="flex justify-center gap-x-1.5">
            {CARDS.map((_, i) => (
              <button
                type="button"
                key={i}
                onClick={() => api?.scrollTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  current === i ? "w-4 bg-primary" : "w-1.5 bg-muted-foreground/40",
                )}
              />
            ))}
          </div>

          {/* TmnBalance always visible below carousel */}
          <TmnBalance valueInTmn={tmnAccount?.value_in_irt} isLoading={isLoading} />
        </div>
      )}
    </div>
  );
};

export default AssetsBalance;
