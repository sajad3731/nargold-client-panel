import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, TrendingDown, TrendingUp } from "lucide-react";

import type { GetMarketStatsOutputDTOV1 } from "@nargold/data";
import { Button } from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import StatefulText from "../../_components/stateful-text";

interface Props {
  breadcrumb: ReactNode;
  h1: ReactNode;
  description: ReactNode;
  marketStats?: GetMarketStatsOutputDTOV1;
}

const HeroSectionComponent = async ({ breadcrumb, h1, description, marketStats }: Props) => {
  return (
    <section className="relative flex w-full flex-col items-center overflow-hidden bg-primary-foreground pt-[104px] pb-10 lg:bg-background lg:pt-[120px] lg:pb-20">
      {/* ----------------------background-image---------------- */}
      <Image
        src="/assets/images/markets/markets-hero-image-low.webp"
        alt=""
        fill
        priority
        className="z-[1] object-cover"
        sizes="100vw"
        style={{ objectFit: "cover" }}
      />

      {/* ---------------contents---------------------------- */}
      <div className="relative z-2 mx-auto flex w-full flex-col items-center px-4 lg:max-w-[1072px]">
        {breadcrumb}

        {h1}

        {typeof description === "string" ? (
          <p className="mt-6 max-w-[290px] text-center text-xs leading-loose font-medium text-foreground lg:mt-4 lg:max-w-[550px] lg:text-sm">
            {description}
          </p>
        ) : (
          <div className="mt-6 max-w-[290px] lg:mt-4 lg:max-w-[550px] [&_p]:text-center [&_p]:text-xs [&_p]:font-medium [&_p]:text-foreground lg:[&_p]:text-sm">
            {description}
          </div>
        )}

        <Link href={`${process.env.NEXT_PUBLIC_PANEL_URL ?? ""}/signin?redirect=/trade`}>
          <Button className="mt-6 h-[52px] w-[210px] bg-brand font-medium text-black">
            شروع خرید و فروش طلا
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </Link>

        {marketStats && (
          <div className="mt-6 flex w-full flex-wrap items-stretch gap-2 lg:mt-10">
            {marketStats?.items?.map((item, index) => (
              <div
                key={item.currency.code}
                className={`w-[calc(50%-4px)] lg:flex-1 ${marketStats.items.length === 3 && index === 2 && "w-full"} flex shrink-0 flex-col items-center rounded-2xl border bg-white/5 px-4 py-6 backdrop-blur-[50px] lg:w-auto`}
              >
                <div className="py-0.5 text-center text-sm font-medium text-foreground">
                  قیمت {item.currency.persian_name}
                </div>
                <div className="mt-4 flex items-center gap-x-1.5 py-0.5 lg:mt-1.5">
                  <StatefulText className="text-lg font-bold text-foreground">
                    {decimalize(item.price_in_irr).dividedBy(10).toFixed(0)}
                  </StatefulText>
                  <span className="text-xs font-medium text-muted-foreground">تومان</span>
                </div>
                <div className="mt-3 flex items-center gap-x-1 py-0.5">
                  <StatefulText className="text-xs font-bold" isColorful isPercentage>
                    {decimalize(item.change_24h).toDP(2).toFixed()}
                  </StatefulText>
                  {!decimalize(item.change_24h).isZero() &&
                    decimalize(item.change_24h).greaterThan(0) && (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    )}
                  {!decimalize(item.change_24h).isZero() &&
                    !decimalize(item.change_24h).greaterThan(0) && (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default HeroSectionComponent;
