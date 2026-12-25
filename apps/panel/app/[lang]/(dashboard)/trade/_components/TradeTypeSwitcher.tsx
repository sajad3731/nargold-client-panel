"use client";

import { useState, type ComponentType, type SVGProps } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronDown, ChevronLeft, History } from "lucide-react";

import { cn } from "@nargold/uikit";

import { DrawerOrModal } from "@/components/drawer-or-modal";

import {
  buildTradeHref,
  LIMIT_ORDERS_HREF,
  replaceTradeHref,
  type TradeOrderType,
} from "./order-type";
import { FlashBoxIcon, TrendUpBoxIcon } from "./trade-icons";

const TRADE_TYPE_OPTIONS: ReadonlyArray<{
  type: TradeOrderType;
  title: string;
  subtitle: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}> = [
  {
    type: "market",
    title: "آسان و فوری",
    subtitle: "خرید و فروش فوری با قیمت لحظه‌ای بازار",
    Icon: FlashBoxIcon,
  },
  {
    type: "limit",
    title: "با قیمت مشخص",
    subtitle: "سفارش در قیمت دلخواه شما، اجرای خودکار",
    Icon: TrendUpBoxIcon,
  },
];

const titleOf = (type: TradeOrderType) =>
  TRADE_TYPE_OPTIONS.find((option) => option.type === type)?.title ?? "";

/** Navigates to the other order type, keeping the market and the side. */
function useSelectTradeType() {
  const searchParams = useSearchParams();
  return (type: TradeOrderType) => {
    replaceTradeHref(
      buildTradeHref({
        mode: searchParams.get("mode"),
        metalType: searchParams.get("metal_type"),
        type,
      }),
    );
  };
}

/** Desktop order-type tabs above the trade form, with the matching history link. */
export function TradeTypeTabs({ current }: { current: TradeOrderType }) {
  const selectType = useSelectTradeType();
  const historyHref = current === "limit" ? LIMIT_ORDERS_HREF : "/history?category=trade";

  return (
    <div className="hidden w-full items-center justify-between border-b border-muted lg:flex">
      <div className="flex items-center">
        {TRADE_TYPE_OPTIONS.map(({ type, title, Icon }) => {
          const active = type === current;
          return (
            <button
              key={type}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => {
                if (!active) selectType(type);
              }}
              className="px-3"
            >
              <span
                className={cn(
                  "flex items-center gap-2 border-b-2 py-3 text-base leading-7 font-bold tracking-[-0.6px]",
                  active
                    ? "border-brand text-foreground"
                    : "border-transparent text-muted-foreground opacity-50",
                )}
              >
                <Icon className="size-6" />
                {title}
              </span>
            </button>
          );
        })}
      </div>
      <Link
        href={historyHref}
        className="flex items-center gap-2 text-sm leading-5 font-medium text-foreground"
      >
        <History className="size-4" />
        تاریخچه سفارش‌ها
      </Link>
    </div>
  );
}

/** Mobile picker of the order type (bottom sheet). */
export function TradeTypeDrawer({
  open,
  onOpenChange,
  current,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  current: TradeOrderType;
}) {
  const selectType = useSelectTradeType();

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title={<span className="text-xl font-bold text-foreground">نوع معامله</span>}
      dialogContentClassName="max-w-[370px]"
    >
      <div className="flex flex-col gap-2 pb-2" dir="rtl">
        {TRADE_TYPE_OPTIONS.map(({ type, title, subtitle, Icon }) => (
          <button
            key={type}
            type="button"
            aria-current={current === type ? "true" : undefined}
            onClick={() => {
              onOpenChange(false);
              if (type !== current) selectType(type);
            }}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-xl bg-primary-foreground p-4 text-right transition-colors hover:bg-secondary/70",
              current === type && "ring-1 ring-border",
            )}
          >
            <span className="flex min-w-0 items-center gap-3">
              <Icon className="size-6 shrink-0 text-foreground" />
              <span className="flex min-w-0 flex-col gap-1">
                <span className="text-sm font-bold text-foreground">{title}</span>
                <span className="text-xs font-medium text-muted-foreground">{subtitle}</span>
              </span>
            </span>
            <ChevronLeft className="size-5 shrink-0 text-muted-foreground" />
          </button>
        ))}
      </div>
    </DrawerOrModal>
  );
}

/** Mobile header title that opens the order-type picker ("با قیمت مشخص ▾"). */
export function TradeTypeTrigger({ current }: { current: TradeOrderType }) {
  const [open, setOpen] = useState(false);
  const Icon = current === "limit" ? TrendUpBoxIcon : FlashBoxIcon;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 text-xl leading-7 font-bold tracking-[-0.6px] text-foreground"
      >
        <Icon className="size-6" />
        {titleOf(current)}
        <ChevronDown className="size-4" />
      </button>
      <TradeTypeDrawer open={open} onOpenChange={setOpen} current={current} />
    </>
  );
}

/** Icon-only entry to the order-type picker, for headers that keep their own title. */
export function TradeTypeIconButton({ current }: { current: TradeOrderType }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="نوع معامله"
        onClick={() => setOpen(true)}
        className="flex size-6 items-center justify-center text-muted-foreground lg:hidden"
      >
        <TrendUpBoxIcon className="size-6" />
      </button>
      <TradeTypeDrawer open={open} onOpenChange={setOpen} current={current} />
    </>
  );
}
