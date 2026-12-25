"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, FileClock, Plus } from "lucide-react";

import {
  OTCOrderType,
  OTCTradeStatusType,
  useOtcSearchTradesNormalized,
  type OTCTradeNormalized,
} from "@nargold/data";
import { Button, cn, pressable, Skeleton, Tabs, TabsList, TabsTrigger } from "@nargold/uikit";

import { ApiError } from "@/components/api-error";
import { AssetLogo } from "@/components/asset-logo";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import { formatJalaliHistoryDateTime } from "@/lib/datetime/jalali";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

import { buildTradeHref } from "../_components/order-type";
import { currencyLabel } from "../_components/trade-math";
import { limitOrderFigures, limitOrderStatus } from "./_components/order-view";
import OrderDetail from "./_components/OrderDetail";

const PAGE_STEP = 20;
const MAX_PAGE_SIZE = 100;

type OrdersTab = "active" | "history";

const NEW_ORDER_HREF = buildTradeHref({ type: "limit" });

/**
 * Limit orders of the user: OPEN ones under "active", every other status under
 * "history". The generated client joins array params with commas, which the
 * API reads as one value, so "history" cannot list its statuses: it asks for
 * every limit order and drops the OPEN ones here.
 */
export default function LimitOrdersPage() {
  const isMobile = useIsMobile();
  const { userUuid } = useProfileUser();
  const [tab, setTab] = useState<OrdersTab>("active");
  const [pageSize, setPageSize] = useState(PAGE_STEP);
  const [selected, setSelected] = useState<OTCTradeNormalized | null>(null);

  // The route stays mounted between visits, so the last tab would survive a
  // revisit. Every entry starts on the active orders.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset to the active tab on every entry; relies on the effect re-running when the route is shown again
    setTab("active");
    setPageSize(PAGE_STEP);
    setSelected(null);
  }, []);

  const ordersQuery = useOtcSearchTradesNormalized(
    userUuid,
    {
      order_types: [OTCOrderType.LIMIT],
      status_types: tab === "active" ? [OTCTradeStatusType.OPEN] : undefined,
      page_size: pageSize,
    },
    // Orders fill, expire and get canceled on the server; re-check on every visit and tab switch.
    { query: { enabled: !!userUuid, staleTime: 0 } },
  );

  const items = ordersQuery.data?.data.items ?? [];
  const orders =
    tab === "active"
      ? items
      : items.filter((order) => order.status_type !== OTCTradeStatusType.OPEN);
  const total = ordersQuery.data?.data.total_count ?? 0;
  const canLoadMore = items.length < total && pageSize < MAX_PAGE_SIZE;
  const isEmpty = !ordersQuery.isLoading && !ordersQuery.isError && orders.length === 0;

  return (
    <div className="w-full pb-6 lg:py-8">
      <div className="mx-auto w-full max-w-[1040px] px-4 pt-4 lg:px-0 lg:pt-0">
        <Link
          href={NEW_ORDER_HREF}
          className="flex w-fit items-center gap-1 text-xs font-medium text-muted-foreground"
        >
          <ChevronRight className="size-4" />
          بازگشت
        </Link>

        <div className="mt-6 flex w-full flex-col rounded-3xl lg:bg-background lg:p-6">
          <h1 className="text-xl font-bold text-foreground">تاریخچه سفارشات</h1>

          <Tabs
            value={tab}
            onValueChange={(value) => {
              setTab(value as OrdersTab);
              setPageSize(PAGE_STEP);
            }}
            className="mt-6 w-full"
            dir="rtl"
          >
            <TabsList className="h-10 w-full rounded-lg bg-secondary p-1 lg:h-auto lg:w-full lg:justify-start lg:rounded-none lg:border-b lg:border-border lg:bg-transparent lg:p-0">
              {(
                [
                  ["active", "سفارش‌های فعال"],
                  ["history", "تاریخچه سفارش‌ها"],
                ] as const
              ).map(([value, label]) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  className={cn(
                    "h-full flex-1 rounded-md text-sm font-medium",
                    "data-[state=active]:bg-foreground data-[state=active]:text-background",
                    "lg:h-11 lg:flex-none lg:rounded-none lg:px-4 lg:data-[state=active]:border-b-2 lg:data-[state=active]:border-foreground lg:data-[state=active]:bg-transparent lg:data-[state=active]:text-foreground lg:data-[state=active]:shadow-none",
                  )}
                >
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {ordersQuery.isError && (
            <ApiError className="py-16" retryFunction={() => ordersQuery.refetch()} />
          )}
          {isEmpty && <OrdersEmptyState />}
          {!ordersQuery.isError && !isEmpty && isMobile && (
            <OrdersListMobile
              orders={orders}
              isLoading={ordersQuery.isLoading}
              onOpen={setSelected}
            />
          )}
          {!ordersQuery.isError && !isEmpty && !isMobile && (
            <OrdersTableDesktop
              orders={orders}
              isLoading={ordersQuery.isLoading}
              onOpen={setSelected}
            />
          )}

          {canLoadMore && (
            <div className="mt-4 flex w-full justify-center">
              <Button
                variant="outline"
                onClick={() => setPageSize((size) => Math.min(MAX_PAGE_SIZE, size + PAGE_STEP))}
              >
                نمایش بیشتر
              </Button>
            </div>
          )}

          <Button asChild className="mt-8 w-full font-medium lg:mx-auto lg:w-[280px]">
            <Link href={NEW_ORDER_HREF}>
              <Plus className="size-4" />
              ثبت سفارش جدید
            </Link>
          </Button>
        </div>
      </div>

      <OrderDetail order={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

const OrdersEmptyState = () => (
  <div className="flex w-full flex-col items-center gap-2 py-24 text-center">
    <FileClock className="size-10 text-muted-foreground" />
    <div className="mt-2 text-sm font-bold text-foreground">لیست سفارش‌ها خالی است</div>
    <div className="text-xs text-muted-foreground">
      سفارش‌هایی که با قیمت مشخص ثبت می‌کنید، اینجا نمایش داده می‌شوند.
    </div>
  </div>
);

const SideIcon = ({ isBuy }: { isBuy: boolean }) => (
  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary">
    {isBuy ? (
      <ArrowDown className="size-4 text-success" />
    ) : (
      <ArrowUp className="size-4 text-destructive" />
    )}
  </div>
);

const OrdersListMobile = ({
  orders,
  isLoading,
  onOpen,
}: {
  orders: OTCTradeNormalized[];
  isLoading: boolean;
  onOpen: (order: OTCTradeNormalized) => void;
}) => {
  if (isLoading) {
    return (
      <div className="mt-4 w-full">
        {[1, 2, 3].map((item) => (
          <div key={item} className="flex w-full items-center gap-3 border-b border-border py-6">
            <Skeleton className="size-8 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-32 rounded-full" />
              <Skeleton className="h-3 w-24 rounded-full" />
            </div>
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="mt-4 w-full">
      {orders.map((order) => {
        const figures = limitOrderFigures(order);
        const status = limitOrderStatus(order);
        const asset = currencyLabel(order.base_currency.code, order.base_currency.persian_name);
        return (
          <div
            key={order.otc_trade_uuid}
            className="flex w-full cursor-pointer items-center gap-3 border-b border-border py-6 last:border-none"
            {...pressable(() => onOpen(order))}
          >
            <SideIcon isBuy={figures.isBuy} />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-center gap-1 text-sm font-medium text-foreground">
                {figures.isBuy ? "خرید" : "فروش"}
                <StatefulText className="text-sm font-medium">{figures.grams}</StatefulText>
                گرم {asset}
              </div>
              <div className="text-xs text-muted-foreground">
                {formatJalaliHistoryDateTime(order.created_at)}
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-1">
                <StatefulText className="text-sm font-medium text-foreground">
                  {figures.limitPrice}
                </StatefulText>
                <span className="text-xs text-muted-foreground">تومان</span>
              </div>
              <div className={cn("text-xs font-medium", status.className)}>{status.label}</div>
            </div>
            <ChevronLeft className="size-4 shrink-0 text-muted-foreground" />
          </div>
        );
      })}
    </div>
  );
};

const TABLE_HEAD = [
  { title: "نوع سفارش", className: "flex-1 justify-start" },
  { title: "قیمت سفارش", className: "flex-1 justify-center" },
  { title: "مقدار", className: "flex-1 justify-center" },
  { title: "مبلغ کل", className: "flex-1 justify-center" },
  { title: "نوع معامله", className: "w-[80px] justify-center" },
  { title: "وضعیت", className: "w-[100px] justify-center" },
  { title: "تاریخ", className: "w-[140px] justify-center" },
  { title: "جزییات", className: "w-[50px] justify-end" },
];

const OrdersTableDesktop = ({
  orders,
  isLoading,
  onOpen,
}: {
  orders: OTCTradeNormalized[];
  isLoading: boolean;
  onOpen: (order: OTCTradeNormalized) => void;
}) => (
  <div className="w-full">
    <div className="mt-2 flex w-full items-center gap-x-2 py-4">
      {TABLE_HEAD.map((head) => (
        <div
          key={head.title}
          className={cn("flex shrink-0 text-sm font-medium text-muted-foreground", head.className)}
        >
          {head.title}
        </div>
      ))}
    </div>
    {isLoading
      ? [1, 2, 3].map((item) => (
          <div key={item} className="flex w-full items-center gap-x-2 border-b border-border py-6">
            <Skeleton className="h-6 w-full rounded-full" />
          </div>
        ))
      : orders.map((order) => {
          const figures = limitOrderFigures(order);
          const status = limitOrderStatus(order);
          return (
            <div
              key={order.otc_trade_uuid}
              className="flex w-full cursor-pointer items-center gap-x-2 border-b border-border py-6 last:border-none"
              {...pressable(() => onOpen(order))}
            >
              <div className="flex flex-1 shrink-0 items-center gap-2">
                <AssetLogo src={order.base_currency.logo_url} size={24} />
                <span className="text-xs font-medium text-foreground">
                  {order.base_currency.persian_name}
                </span>
              </div>
              <div className="flex flex-1 shrink-0 items-center justify-center gap-1">
                <StatefulText className="text-xs font-medium text-foreground">
                  {figures.limitPrice}
                </StatefulText>
                <span className="text-xs text-foreground">تومان</span>
              </div>
              <div className="flex flex-1 shrink-0 items-center justify-center gap-1">
                <StatefulText className="text-xs font-medium text-foreground">
                  {figures.grams}
                </StatefulText>
                <span className="text-xs text-foreground">گرم</span>
              </div>
              <div className="flex flex-1 shrink-0 items-center justify-center gap-1">
                <StatefulText className="text-xs font-medium text-foreground">
                  {figures.total}
                </StatefulText>
                <span className="text-xs text-foreground">تومان</span>
              </div>
              <div
                className={cn(
                  "flex w-[80px] shrink-0 justify-center text-xs font-medium",
                  figures.isBuy ? "text-success" : "text-destructive",
                )}
              >
                {figures.isBuy ? "خرید" : "فروش"}
              </div>
              <div
                className={cn(
                  "flex w-[100px] shrink-0 justify-center text-xs font-medium",
                  status.className,
                )}
              >
                {status.label}
              </div>
              <div className="flex w-[140px] shrink-0 justify-center text-xs text-muted-foreground">
                {formatJalaliHistoryDateTime(order.created_at)}
              </div>
              <div className="flex w-[50px] shrink-0 justify-end">
                <ChevronLeft className="size-4 text-muted-foreground" />
              </div>
            </div>
          );
        })}
  </div>
);
