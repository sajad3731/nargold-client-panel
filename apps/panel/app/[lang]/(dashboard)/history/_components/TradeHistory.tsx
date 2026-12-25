"use client";

import { useState } from "react";
import { ChevronLeft } from "lucide-react";

import {
  TradeSideType,
  useOtcSearchTradesNormalized,
  type OTCTradeNormalized,
} from "@nargold/data";
import { Button, pressable, Skeleton, Tabs, TabsList, TabsTrigger } from "@nargold/uikit";

import { ApiError } from "@/components/api-error";
import { AssetLogo } from "@/components/asset-logo";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

import { formatHistoryDate, tradeStatusBadge } from "./history-utils";
import TradeEmptyState from "./TradeEmptyState";
import TradeHistoryItemDetail from "./TradeHistoryItemDetail";

const PAGE_STEP = 20;
const MAX_PAGE_SIZE = 100;

const TradeTableHeader = [
  { id: "1", title: "پرداختی", position: "justify-start" },
  { id: "2", title: "ارز دریافتی", position: "justify-center" },
  { id: "3", title: "مقدار پرداختی", position: "justify-center" },
  { id: "4", title: "مقدار دریافتی", position: "justify-center" },
  {
    id: "5",
    title: "نوع معامله",
    width: "w-[70px]",
    position: "justify-center",
  },
  { id: "6", title: "وضعیت", width: "w-[80px]", position: "justify-center" },
  { id: "7", title: "تاریخ", width: "w-[100px]", position: "justify-center" },
  { id: "8", title: "جزییات", width: "w-[50px]", position: "justify-end" },
];

interface TradeRowView {
  paidName: string;
  paidLogo: string;
  receivedName: string;
  receivedLogo: string;
  paidAmount: string;
  paidUnit: string;
  receivedAmount: string | null;
  receivedUnit: string;
  sideLabel: string;
  statusLabel: string;
  statusClass: string;
  date: string;
}

function toRow(trade: OTCTradeNormalized): TradeRowView {
  const isBuy = trade.side === TradeSideType.BUY;
  const status = tradeStatusBadge(trade.status_type);
  return {
    paidName: (isBuy ? trade.quote_currency : trade.base_currency).persian_name,
    paidLogo: (isBuy ? trade.quote_currency : trade.base_currency).logo_url,
    receivedName: (isBuy ? trade.base_currency : trade.quote_currency).persian_name,
    receivedLogo: (isBuy ? trade.base_currency : trade.quote_currency).logo_url,
    paidAmount: isBuy ? trade.total_value : trade.input_amount,
    paidUnit: isBuy ? "تومان" : "گرم",
    receivedAmount: isBuy ? trade.output_amount : trade.total_value,
    receivedUnit: isBuy ? "گرم" : "تومان",
    sideLabel: isBuy ? "خرید" : "فروش",
    statusLabel: status.label,
    statusClass: status.className,
    date: formatHistoryDate(trade.created_at),
  };
}

const TradeHistory = () => {
  const isMobile = useIsMobile();
  const { userUuid } = useProfileUser();
  const [activeTradeSide, setActiveTradeSide] = useState("all");
  const [pageSize, setPageSize] = useState(PAGE_STEP);
  const [selectedTrade, setSelectedTrade] = useState<OTCTradeNormalized | null>(null);

  const sellSide = activeTradeSide === "sell" ? TradeSideType.SELL : undefined;
  const side = activeTradeSide === "buy" ? TradeSideType.BUY : sellSide;

  const tradesQuery = useOtcSearchTradesNormalized(
    userUuid,
    { side, page_size: pageSize },
    { query: { enabled: !!userUuid } },
  );

  const trades = tradesQuery.data?.data.items ?? [];
  const total = tradesQuery.data?.data.total_count ?? 0;
  const canLoadMore = trades.length < total && pageSize < MAX_PAGE_SIZE;

  const onSideChange = (value: string) => {
    setActiveTradeSide(value);
    setPageSize(PAGE_STEP);
  };

  return (
    <div className="w-full">
      {/* -------tabs------------------ */}
      <div className="w-full border-b border-border">
        <Tabs
          value={activeTradeSide}
          defaultValue="all"
          className="mt-4"
          onValueChange={onSideChange}
          dir="rtl"
        >
          <TabsList variant="line" className="border-none">
            <TabsTrigger
              className={`h-full rounded-none ${activeTradeSide === "all" ? "border-b-2 border-foreground" : ""}`}
              value="all"
            >
              همه موارد
            </TabsTrigger>
            <TabsTrigger
              className={`h-full rounded-none ${activeTradeSide === "buy" ? "border-b-2 border-foreground" : ""}`}
              value="buy"
            >
              خریدها
            </TabsTrigger>
            <TabsTrigger
              className={`h-full rounded-none ${activeTradeSide === "sell" ? "border-b-2 border-foreground" : ""} `}
              value="sell"
            >
              فروش‌ها
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {tradesQuery.isError && (
        <ApiError className="py-16" retryFunction={() => tradesQuery.refetch()} />
      )}
      {!tradesQuery.isError && !tradesQuery.isLoading && trades.length === 0 && <TradeEmptyState />}
      {!tradesQuery.isError && !(!tradesQuery.isLoading && trades.length === 0) && isMobile && (
        <TradeListMobile
          trades={trades}
          isLoading={tradesQuery.isLoading}
          onOpenDetail={setSelectedTrade}
        />
      )}
      {!tradesQuery.isError && !(!tradesQuery.isLoading && trades.length === 0) && !isMobile && (
        <TradeTableDesktop
          trades={trades}
          isLoading={tradesQuery.isLoading}
          onOpenDetail={setSelectedTrade}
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

      <TradeHistoryItemDetail
        trade={selectedTrade}
        isOpen={!!selectedTrade}
        onClose={() => setSelectedTrade(null)}
      />
    </div>
  );
};

export default TradeHistory;

const TradeTableDesktop = ({
  trades,
  isLoading,
  onOpenDetail,
}: {
  trades: OTCTradeNormalized[];
  isLoading: boolean;
  onOpenDetail: (trade: OTCTradeNormalized) => void;
}) => {
  return (
    <div className="w-full">
      {/* -------table-header---------------------- */}
      <div className="mt-4 flex w-full items-center gap-x-2 py-4">
        {TradeTableHeader.map((item) => (
          <div
            key={item.id}
            className={`${item.width ?? "flex-1"} flex shrink-0 items-center gap-x-1 ${item.position}`}
          >
            <div className="text-sm font-medium text-muted-foreground">{item.title}</div>
          </div>
        ))}
      </div>
      {/* -------table-body---------------------- */}
      {isLoading ? (
        <TradeTableDesktopLoading />
      ) : (
        <>
          {trades.map((trade) => {
            const row = toRow(trade);
            return (
              <div
                key={trade.otc_trade_uuid}
                className="border-borer flex w-full cursor-pointer items-center gap-x-2 border-b py-9 last:border-none"
                {...pressable(() => onOpenDetail(trade))}
              >
                <div className="flex flex-1 items-center gap-x-2">
                  <AssetLogo
                    src={
                      row.paidLogo.includes("IRR")
                        ? "/assets/images/global/tmn-logo.png"
                        : row.paidLogo
                    }
                    size={24}
                  />
                  <div className="text-xs font-medium text-foreground">{row.paidName}</div>
                </div>

                <div className="flex flex-1 items-center justify-center gap-x-2">
                  <AssetLogo
                    src={
                      row.receivedLogo.includes("IRR")
                        ? "/assets/images/global/tmn-logo.png"
                        : row.receivedLogo
                    }
                    size={24}
                  />
                  <div className="text-xs font-medium text-foreground">{row.receivedName}</div>
                </div>

                <div className="flex flex-1 items-center justify-center gap-x-1">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {/* {row.paidAmount} */}
                    {trade.input_amount}
                  </StatefulText>
                  <div className="text-xs font-medium text-foreground">{row.paidUnit}</div>
                </div>

                <div className="flex flex-1 items-center justify-center gap-x-1">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {/* {row.receivedAmount} */}
                    {trade.output_amount}
                  </StatefulText>
                  <div className="text-xs font-medium text-foreground">{row.receivedUnit}</div>
                </div>

                <div className="flex w-[70px] shrink-0 items-center justify-center">
                  <div className="text-xs font-medium text-muted-foreground">{row.sideLabel}</div>
                </div>

                <div className="flex w-[80px] shrink-0 items-center justify-center">
                  <div
                    className={`rounded-full bg-secondary px-2.5 py-1 text-xs font-medium ${row.statusClass}`}
                  >
                    {row.statusLabel}
                  </div>
                </div>

                <div className="flex w-[100px] shrink-0 items-center justify-center">
                  <div className="text-center text-xs font-medium text-muted-foreground">
                    {row.date}
                  </div>
                </div>

                <div className="flex w-[50px] shrink-0 items-center justify-end">
                  <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
};

const TradeTableDesktopLoading = () => {
  return (
    <div className="w-full">
      {[1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="border-borer flex w-full cursor-pointer items-center gap-x-2 border-b py-9 last:border-none"
        >
          <div className="flex flex-1 items-center gap-x-2">
            <Skeleton className="h-6 w-6 rounded-full" />
            <Skeleton className="h-4 w-8 rounded-full" />
          </div>

          <div className="flex flex-1 items-center justify-center gap-x-2">
            <Skeleton className="h-6 w-6 rounded-full" />
            <Skeleton className="h-4 w-15 rounded-full" />
          </div>

          <div className="flex flex-1 items-center justify-center gap-x-1">
            <Skeleton className="h-4 w-12 rounded-full" />
          </div>

          <div className="flex flex-1 items-center justify-center gap-x-1">
            <Skeleton className="h-4 w-12 rounded-full" />
          </div>

          <div className="flex w-[70px] shrink-0 items-center justify-center">
            <Skeleton className="h-4 w-6 rounded-full" />
          </div>

          <div className="flex w-[80px] shrink-0 items-center justify-center">
            <Skeleton className="h-6 w-12 rounded-full" />
          </div>

          <div className="flex w-[100px] shrink-0 items-center justify-center">
            <Skeleton className="h-4 w-10 rounded-full" />
          </div>

          <div className="flex w-[50px] shrink-0 items-center justify-end">
            <Skeleton className="h-4 w-4 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
};

const TradeListMobile = ({
  trades,
  isLoading,
  onOpenDetail,
}: {
  trades: OTCTradeNormalized[];
  isLoading: boolean;
  onOpenDetail: (trade: OTCTradeNormalized) => void;
}) => {
  if (isLoading) {
    return <TradeListMobileLoading />;
  }
  return (
    <div className="w-full">
      {trades.map((trade) => {
        const row = toRow(trade);
        return (
          <div
            key={trade.otc_trade_uuid}
            className="flex w-full items-center justify-between gap-x-2 border-b border-border px-4 py-6 last:border-none"
            {...pressable(() => onOpenDetail(trade))}
          >
            <div className="flex items-center gap-x-4">
              <AssetLogo src={trade.base_currency.logo_url} size={32} />
              <div>
                <div className="text-sm font-bold text-foreground">
                  {row.sideLabel} {trade.base_currency.persian_name}
                </div>
                <div className="mt-1.5 flex items-center gap-x-1">
                  <StatefulText className="text-xs font-bold text-foreground">
                    {/* {row.paidAmount} */}
                    {trade.input_amount}
                  </StatefulText>
                  <div className="text-xs font-bold text-foreground">{row.paidUnit}</div>
                </div>
                <div className="mt-1.5 text-xs font-medium text-muted-foreground">{row.date}</div>
              </div>
            </div>

            <div className="flex items-center gap-x-2">
              <div
                className={`rounded-full bg-secondary px-2.5 py-1 text-xs font-medium ${row.statusClass}`}
              >
                {row.statusLabel}
              </div>
              <ChevronLeft className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const TradeListMobileLoading = () => {
  return (
    <div className="w-full">
      {[1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="flex w-full items-center justify-between gap-x-2 border-b border-border px-4 py-6 last:border-none"
        >
          <div className="flex items-center gap-x-4">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div>
              <Skeleton className="h-5 w-8 rounded-full" />
              <div className="mt-1.5 flex items-center gap-x-1">
                <Skeleton className="h-4 w-10 rounded-full" />
              </div>
              <Skeleton className="mt-1.5 h-4 w-10 rounded-full" />
            </div>
          </div>

          <div className="flex items-center gap-x-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-4 w-4 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
};
