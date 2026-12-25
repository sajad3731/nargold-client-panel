import type { ReactNode } from "react";
import Image from "next/image";
import { Info } from "lucide-react";

import { cn, Popover, PopoverContent, PopoverTrigger, Skeleton } from "@nargold/uikit";

import { AssetLogo } from "@/components/asset-logo";
import StatefulText from "@/components/stateful-text/StatefulText";

import { isGoldMetal } from "../order-type";

/** Figures of a limit order as the proforma, the result screen and the detail sheet show them. */
export interface LimitSummary {
  /** Toman per gram the order fires at. */
  limitPrice: string;
  /** Grams received (buy) or given (sell). */
  grams: string;
  /** Gross metal value in Toman (grams × limit price). */
  orderValue: string;
  /** Fee in Toman, insurance included on buy. */
  fee: string;
  /** Pre-discount fee, shown struck through when a discount applies. */
  feeGross?: string | null;
  /** Buy: total blocked and paid. Sell: net Toman received. */
  total: string;
  lifetimeDays: number;
}

const SkeletonValue = ({ isLoading, children }: { isLoading: boolean; children: ReactNode }) => (
  <span className="relative inline-block max-w-full align-middle">
    <span className={cn("block", isLoading && "invisible")}>{children}</span>
    {isLoading ? (
      <Skeleton aria-hidden className="pointer-events-none absolute inset-0 rounded-full" />
    ) : null}
  </span>
);

const Row = ({ title, children }: { title: ReactNode; children: ReactNode }) => (
  <div className="flex w-full items-center justify-between">
    <div className="flex items-center gap-1 text-xs leading-4 font-normal text-muted-foreground">
      {title}
    </div>
    {children}
  </div>
);

const Value = ({
  value,
  unit,
  struck,
  isLoading,
}: {
  value: string | number | null;
  unit: string;
  struck?: string | null;
  isLoading: boolean;
}) => (
  <div className="flex items-center gap-1">
    <SkeletonValue isLoading={isLoading}>
      <StatefulText className="text-sm leading-5 font-medium text-foreground">{value}</StatefulText>
    </SkeletonValue>
    {struck ? (
      <StatefulText className="text-xs leading-4 font-medium text-muted-foreground line-through">
        {struck}
      </StatefulText>
    ) : null}
    <span className="text-xs leading-4 font-normal text-muted-foreground">{unit}</span>
  </div>
);

const Leg = ({
  icon,
  label,
  value,
  isLoading,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  isLoading: boolean;
}) => (
  <div className="flex min-w-0 flex-1 flex-col items-center gap-2 p-3">
    {icon}
    <div className="flex flex-col items-center gap-1">
      <div className="text-xs leading-4 font-normal text-muted-foreground">{label}</div>
      <SkeletonValue isLoading={isLoading}>
        <StatefulText className="text-lg leading-7 font-medium text-foreground">
          {value}
        </StatefulText>
      </SkeletonValue>
    </div>
  </div>
);

/** Glow bar + paid/received legs + the figure rows, as in the limit-order proforma. */
export function LimitProformaCard({
  isBuy,
  asset,
  metalCode,
  metalLogoUrl,
  summary,
  isLoading = false,
  className,
}: {
  isBuy: boolean;
  /** Asset noun (طلا / نقره). */
  asset: string;
  /** Traded metal code: gold shows the gold-bar artwork, other metals their logo. */
  metalCode: string;
  /** Base-currency logo from the API, for metals without bespoke artwork. */
  metalLogoUrl?: string | null;
  summary: LimitSummary;
  isLoading?: boolean;
  className?: string;
}) {
  const cash = (
    <Leg
      icon={
        <Image
          src="/assets/images/trade/limit-cash-stack.png"
          alt=""
          width={40}
          height={40}
          className="size-10 object-contain"
        />
      }
      label={`مبلغ ${isBuy ? "پرداختی" : "دریافتی"} (تومان)`}
      value={summary.total}
      isLoading={isLoading}
    />
  );
  const metal = (
    <Leg
      icon={
        isGoldMetal(metalCode) ? (
          <Image
            src="/assets/images/trade/limit-gold-bars.png"
            alt=""
            width={40}
            height={40}
            className="size-10 object-contain"
          />
        ) : (
          <AssetLogo src={metalLogoUrl} size={40} />
        )
      }
      label={isBuy ? `${asset} دریافتی (گرم)` : "مقدار فروش (گرم)"}
      value={summary.grams}
      isLoading={isLoading}
    />
  );

  return (
    <div className={cn("relative w-full py-4", className)}>
      <div className="absolute top-3 left-1/2 h-2 w-[115px] -translate-x-1/2 rounded-[5px] bg-green-400 shadow-[0px_6px_18px_7px_var(--color-green-800)]" />
      <div className="relative flex w-full flex-col gap-1 rounded-lg border border-muted bg-gradient-to-br from-background/45 to-muted/45 p-2 backdrop-blur-[13px]">
        <div className="relative flex w-full items-center justify-between gap-12">
          {/* RTL: the paid leg sits on the right, the received leg on the left. */}
          {isBuy ? cash : metal}
          {isBuy ? metal : cash}
          <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center">
            {[0, 1, 2].map((i) => (
              <Image
                key={i}
                src="/assets/images/trade/limit-dotted-chevron.svg"
                alt=""
                width={14}
                height={20}
                className="-ml-0.5 h-5 w-[13px]"
              />
            ))}
          </div>
        </div>
        <div className="flex w-full flex-col gap-2 rounded-lg bg-background p-3">
          <Row title="قیمت سفارش">
            <Value value={summary.limitPrice} unit="تومان" isLoading={isLoading} />
          </Row>
          <Row title="مقدار سفارش">
            <Value value={summary.orderValue} unit="تومان" isLoading={isLoading} />
          </Row>
          <Row
            title={
              <>
                {isBuy ? (
                  // Popover, not Tooltip: it has to open on tap on mobile.
                  <Popover>
                    <PopoverTrigger asChild>
                      <button type="button" aria-label="توضیح کارمزد">
                        <Info className="size-4" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-fit max-w-64 p-3 text-xs" dir="rtl">
                      شامل کارمزد خرید و هزینه بیمه و نگهداری
                    </PopoverContent>
                  </Popover>
                ) : null}
                کارمزد {isBuy ? "خرید" : "فروش"}
              </>
            }
          >
            <Value
              value={summary.fee}
              struck={summary.feeGross}
              unit="تومان"
              isLoading={isLoading}
            />
          </Row>
          <Row title="مدت اعتبار سفارش">
            <Value value={summary.lifetimeDays} unit="روز" isLoading={false} />
          </Row>
          <Row title={isBuy ? "پرداختی نهایی" : "مبلغ دریافتی"}>
            <Value value={summary.total} unit="تومان" isLoading={isLoading} />
          </Row>
        </div>
      </div>
    </div>
  );
}
