"use client";

import { use, useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Clock, Loader2, ReceiptText, Wallet } from "lucide-react";
import { useReactToPrint } from "react-to-print";

import { OTCTradeStatusType, TradeSideType, useOtcGetTradeNormalized } from "@nargold/data";
import { Button, Skeleton, Spinner } from "@nargold/uikit";
import { decimalize, formatDate } from "@nargold/utils";

import { ApiError } from "@/components/api-error";
import { AssetLogo } from "@/components/asset-logo";
import { invoiceFont } from "@/components/invoice-font/invoice-font";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useInvalidateAfterTrade } from "@/lib/api";

import Invoice from "../../_components/Invoice";

// import "./style.css";

const POLL_INTERVAL_MS = 2_000;
/**
 * A trade whose background task never reports back would otherwise be polled
 * for as long as the tab stays open, so the poll gives up on its own clock and
 * hands the user a retry instead.
 */
const POLL_TIMEOUT_MS = 90_000;

/**
 * Statuses the background execution settles on. Everything else — INITIAL,
 * PENDING, SENT, INCOMPLETE — means `run_trade_execution` is still working and
 * the figures on the trade are not final yet.
 */
const TERMINAL_STATUSES: readonly OTCTradeStatusType[] = [
  OTCTradeStatusType.COMPLETED,
  OTCTradeStatusType.FAILED,
  OTCTradeStatusType.EXPIRED,
  OTCTradeStatusType.AWAITING_FULFILLMENT,
];

const isTerminalStatus = (status?: OTCTradeStatusType) =>
  !!status && TERMINAL_STATUSES.includes(status);

/**
 * The slice of the React Query `Query` object the poll interval reads. Spelling
 * out the whole generic here would pin this file to the normalized query's
 * internal type parameters for no gain.
 */
type PolledTradeQuery = {
  state: { data?: { data?: { status_type?: OTCTradeStatusType } } };
};

export default function TradeResultPage({ params }: { params: Promise<{ uuid: string }> }) {
  const { uuid } = use(params);
  const { userUuid, fullName } = useProfileUser();
  const invalidateAfterTrade = useInvalidateAfterTrade();
  const [pollExpired, setPollExpired] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  // `POST /otc/trades` only schedules the fill, so the trade this page is
  // opened with is usually still executing. Poll it until it settles.
  //
  // The interval is decided from the cached response rather than from this
  // render's state, so the poll that returns a terminal status is also the one
  // that stops the polling — no extra round trip after the trade has settled.
  const tradeQuery = useOtcGetTradeNormalized(userUuid, uuid, {
    query: {
      enabled: !!userUuid,
      refetchInterval: pollExpired
        ? false
        : (query: PolledTradeQuery) =>
            isTerminalStatus(query.state.data?.data?.status_type) ? false : POLL_INTERVAL_MS,
    },
  });

  const trade = tradeQuery.data?.data;
  const statusType = trade?.status_type;
  const isSettled = isTerminalStatus(statusType);

  // Every status change is progress, so the give-up clock restarts with it:
  // a trade still moving through INITIAL → PENDING → SENT is being worked on,
  // and only a status that stops changing for the whole window is stuck.
  useEffect(() => {
    if (isSettled || pollExpired) return;
    const timer = setTimeout(() => setPollExpired(true), POLL_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [statusType, isSettled, pollExpired]);

  // Balance and history were invalidated when the funds were blocked at create
  // time, but the fill moves the assets again. Refresh them once, and only if
  // we actually waited for it — a trade that was already terminal on the first
  // fetch was covered by the invalidation the confirm screen fired.
  const sawPendingRef = useRef(false);
  const invalidatedRef = useRef(false);
  useEffect(() => {
    if (statusType && !isSettled) sawPendingRef.current = true;
  }, [statusType, isSettled]);
  useEffect(() => {
    if (!isSettled || !sawPendingRef.current || invalidatedRef.current) return;
    invalidatedRef.current = true;
    void invalidateAfterTrade();
  }, [isSettled, invalidateAfterTrade]);

  const invoiceRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: invoiceRef,
    documentTitle: `Narbit-Invoice`,
    onBeforePrint: async () => {
      await Promise.all([
        document.fonts.load("400 16px Vazirmatn"),
        document.fonts.load("700 16px Vazirmatn"),
      ]);
      await document.fonts.ready;
    },
    onAfterPrint: () => setIsPrinting(false),
    onPrintError: () => setIsPrinting(false),
    pageStyle: `
    @page { size: A4; margin: 0mm; }
    body { font-family: ${invoiceFont.style.fontFamily}, sans-serif; direction: rtl; }
    * { 
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
  `,
  });

  const handlePrintClick = () => {
    setIsPrinting(true);
    handlePrint();
  };

  if (tradeQuery.isLoading) {
    return (
      <div className="h-dvh w-full lg:h-fit lg:py-8">
        <div className="mx-auto w-full max-w-[430px] bg-card p-4 lg:rounded-3xl lg:p-6">
          <Skeleton className="mx-auto h-16 w-16 rounded-full" />
          <Skeleton className="mx-auto mt-6 h-6 w-40 rounded-full" />
          <Skeleton className="mt-6 h-32 w-full rounded-2xl" />
          <Skeleton className="mt-4 h-48 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (tradeQuery.isError || !trade) {
    return (
      <div className="h-dvh w-full lg:h-fit lg:py-8">
        <div className="mx-auto w-full max-w-[430px] bg-card p-4 lg:rounded-3xl lg:p-6">
          <ApiError retryFunction={() => tradeQuery.refetch()} />
        </div>
      </div>
    );
  }

  // Still executing: the amounts and the applied price are not final, so show
  // the wait instead of rows the next poll would overwrite.
  if (!isSettled) {
    return (
      <PendingTradeCard
        expired={pollExpired}
        onRetry={() => {
          setPollExpired(false);
          void tradeQuery.refetch();
        }}
      />
    );
  }

  const isBuy = trade.side === TradeSideType.BUY;

  // Blocked at the provider rather than filled — terminal for this request,
  // but there is no fill to render.
  if (trade.status_type === OTCTradeStatusType.AWAITING_FULFILLMENT) {
    return <AwaitingFulfillmentCard isBuy={isBuy} />;
  }

  const status = trade.status_type === OTCTradeStatusType.COMPLETED ? "success" : "error";
  // BUY: receive base (output), pay quote (total). SELL: give base (input).
  const gramsAmount = isBuy
    ? decimalize(trade.output_amount).toFixed()
    : decimalize(trade.input_amount).toFixed();

  const insuranceAmount =
    trade?.insurance_fee_amount && Number(trade.insurance_fee_amount) > 0
      ? trade.insurance_fee_amount
      : null;

  return (
    <div className="h-dvh w-full lg:h-fit lg:py-8">
      <div className="relative mx-auto h-full w-full max-w-[430px] overflow-x-hidden bg-card p-4 lg:h-fit lg:rounded-3xl lg:p-6">
        {status === "success" && (
          <Image
            alt=""
            src="/assets/images/trade/trade-success-image.webp"
            width={1676}
            height={872}
            loading="eager"
            className="absolute top-0 left-0 w-full"
          />
        )}
        {status === "error" && (
          <Image
            alt=""
            src="/assets/images/trade/trade-error-image.webp"
            width={1280}
            height={880}
            loading="eager"
            className="absolute top-0 left-0 w-full"
          />
        )}
        <div className="z-2 flex h-full w-full flex-col items-center pt-6 lg:h-fit">
          <BadgeCheck
            className={`h-16 w-16 ${status === "success" ? "text-success" : "text-destructive"} stroke-1`}
          />

          <div className="mt-6 text-center text-xl font-bold text-foreground">
            {isBuy ? "خرید" : "فروش"} {status === "success" ? "موفق" : "ناموفق"}
          </div>

          <div
            className={`relative mt-4 flex w-full gap-x-2 ${isBuy ? "flew-row" : "flex-row-reverse"} items-center justify-center`}
          >
            <div className="relative z-1 flex flex-1 flex-col items-center rounded-2xl bg-primary-foreground p-4">
              <AssetLogo src={trade.quote_currency.logo_url} size={36} />
              <div className="mt-4 text-center text-xs font-normal text-muted-foreground">
                مبلغ {isBuy ? "پرداختی" : "دریافتی"} (تومان)
              </div>
              <StatefulText className="mt-2 text-center text-lg font-medium text-foreground">
                {isBuy ? trade.input_amount : trade.output_amount}
              </StatefulText>
            </div>
            <div className="relative z-1 flex flex-1 flex-col items-center rounded-2xl bg-primary-foreground p-4">
              <AssetLogo src={trade.base_currency.logo_url} size={36} />
              <div className="mt-4 text-center text-xs font-normal text-muted-foreground">
                {isBuy
                  ? ` ${trade.base_currency.persian_name} دریافتی‌ (گرم)`
                  : "مقدار فروش‌ (گرم)"}
              </div>
              <StatefulText className="mt-2 text-center text-lg font-medium text-foreground">
                {gramsAmount}
              </StatefulText>
            </div>
            <div className="absolute z-2 flex h-8 w-8 items-center justify-center rounded-full bg-muted">
              <ArrowLeft className="h-4 w-4 text-foreground" />
            </div>
          </div>

          <div className="mt-6 flex w-full flex-col">
            <ConfirmDetailsDataRow
              title={
                isBuy
                  ? `قیمت ${trade.base_currency.persian_name} در لحظه خرید`
                  : `قیمت ${trade.base_currency.persian_name} در لحظه فروش`
              }
            >
              <div className="flex items-center gap-x-1">
                <StatefulText className="text-xs font-medium text-foreground">
                  {trade.applied_price}
                </StatefulText>
                <div className="text-xs font-medium text-muted-foreground">تومان</div>
              </div>
            </ConfirmDetailsDataRow>

            <ConfirmDetailsDataRow
              title={
                isBuy
                  ? `مقدار ${trade.base_currency.persian_name} دریافتی`
                  : `مقدار ${trade.base_currency.persian_name} پرداختی`
              }
            >
              <div className="flex items-center gap-x-1">
                <StatefulText className="text-xs font-medium text-foreground">
                  {gramsAmount}
                </StatefulText>
                <div className="text-xs font-medium text-muted-foreground">گرم</div>
              </div>
            </ConfirmDetailsDataRow>

            <ConfirmDetailsDataRow title={isBuy ? `مبلغ خرید` : `مبلغ فروش`}>
              <div className="flex items-center gap-x-1">
                <StatefulText className="text-xs font-medium text-foreground">
                  {isBuy
                    ? decimalize(trade.applied_price)
                        .mul(trade.output_amount ?? 0)
                        .toFixed()
                    : decimalize(trade.applied_price)
                        .mul(trade.input_amount ?? 0)
                        .toFixed()}
                </StatefulText>
                <div className="text-xs font-medium text-muted-foreground">تومان</div>
              </div>
            </ConfirmDetailsDataRow>

            <ConfirmDetailsDataRow title={isBuy ? `کارمزد خرید` : `کارمزد فروش `}>
              <div className="flex items-center gap-x-1">
                <StatefulText className="text-xs font-medium text-foreground">
                  {trade.fee_amount}
                </StatefulText>
                <div className="text-xs font-medium text-muted-foreground">تومان</div>
              </div>
            </ConfirmDetailsDataRow>

            {insuranceAmount != null && isBuy && (
              <ConfirmDetailsDataRow title="هزینه بیمه و نگهداری:">
                <div className="flex items-center gap-x-1">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {decimalize(trade.insurance_fee_amount).toFixed(0)}
                  </StatefulText>
                  <div className="text-xs font-medium text-muted-foreground">تومان</div>
                </div>
              </ConfirmDetailsDataRow>
            )}

            <ConfirmDetailsDataRow title="تاریخ">
              <div className="text-xs font-medium text-muted-foreground">
                {formatDate(trade.created_at)}
              </div>
            </ConfirmDetailsDataRow>

            <ConfirmDetailsDataRow
              title={isBuy ? `مبلغ پرداختی` : `مبلغ دریافتی`}
              titleClassName="text-sm! text-foreground!"
            >
              <div className="flex items-center gap-x-1">
                <StatefulText className="text-sm font-medium text-foreground">
                  {isBuy ? trade.input_amount : trade.output_amount}
                </StatefulText>
                <div className="text-sm font-medium text-foreground">تومان</div>
              </div>
            </ConfirmDetailsDataRow>
          </div>

          {trade != null && fullName && gramsAmount && (
            <div className="hidden">
              <Invoice
                ref={invoiceRef}
                data={{
                  invoiceId: trade.trade_number,
                  assetName: trade.base_currency.persian_name,
                  userFullName: fullName,
                  purity: trade.base_currency.code === "GOLD18" ? "750" : "999",
                  weight: gramsAmount,
                  price: trade.applied_price,
                  fee: decimalize(trade.fee_amount).toFixed(),
                  totalValue: isBuy ? (trade.input_amount ?? "") : (trade.output_amount ?? ""),
                  insuranceCosts: decimalize(trade.insurance_fee_amount).toFixed(0),
                  date: formatDate(trade.created_at),
                  feeWithDiscount:
                    trade.discount_amount_irt && !decimalize(trade.discount_amount_irt).isZero()
                      ? decimalize(trade.fee_amount).minus(trade.discount_amount_irt).toFixed()
                      : undefined,
                }}
              />
            </div>
          )}

          <div className="mt-auto w-full lg:mt-0">
            {isBuy && status === "success" && (
              <Button variant="secondary" className="mt-6 h-14 w-full" onClick={handlePrintClick}>
                {isPrinting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ReceiptText className="h-4 w-4" />
                )}
                {isPrinting ? "در حال آماده‌سازی..." : "دانلود فاکتور"}
              </Button>
            )}
            <Link href="/wallet" className="mt-3 inline-block w-full">
              <Button variant="brand" className="h-14 w-full">
                <Wallet className="h-4 w-4" />
                دارایی های من
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const ConfirmDetailsDataRow = ({
  title,
  children,
  titleClassName,
}: {
  title: string;
  children: ReactNode;
  titleClassName?: string;
}) => {
  return (
    <div className="flex w-full items-center justify-between border-b border-muted py-2 last:border-none">
      <div className={`text-xs font-medium text-muted-foreground ${titleClassName ?? ""}`}>
        {title}
      </div>
      {children}
    </div>
  );
};

const ResultCardShell = ({ children }: { children: ReactNode }) => (
  <div className="h-dvh w-full lg:h-fit lg:py-8">
    <div className="mx-auto h-full w-full max-w-[430px] bg-card p-4 lg:h-fit lg:rounded-3xl lg:p-6">
      <div className="flex h-full w-full flex-col items-center pt-6 lg:h-fit">{children}</div>
    </div>
  </div>
);

const PendingTradeCard = ({ expired, onRetry }: { expired: boolean; onRetry: () => void }) => (
  <ResultCardShell>
    {expired ? (
      <Clock className="h-16 w-16 stroke-1 text-muted-foreground" />
    ) : (
      <Spinner className="h-16 w-16 text-brand" />
    )}

    <div className="mt-6 text-center text-xl font-bold text-foreground">
      {expired ? "معامله هنوز در حال بررسی است" : "در حال انجام معامله"}
    </div>

    <div className="mt-4 text-center text-xs leading-5 font-normal text-muted-foreground">
      {expired
        ? "نتیجه معامله هنوز مشخص نشده است. کمی بعد دوباره بررسی کنید یا وضعیت آن را در تاریخچه معاملات ببینید."
        : "معامله شما ثبت شد و در حال پردازش است. این صفحه به صورت خودکار به‌روزرسانی می‌شود."}
    </div>

    <div className="mt-auto w-full lg:mt-6">
      {expired && (
        <Button variant="secondary" className="mt-6 h-14 w-full" onClick={onRetry}>
          بررسی مجدد
        </Button>
      )}
      <Link href="/wallet" className="mt-3 inline-block w-full">
        <Button variant="brand" className="h-14 w-full">
          <Wallet className="h-4 w-4" />
          دارایی های من
        </Button>
      </Link>
    </div>
  </ResultCardShell>
);

const AwaitingFulfillmentCard = ({ isBuy }: { isBuy: boolean }) => (
  <ResultCardShell>
    <Clock className="h-16 w-16 stroke-1 text-muted-foreground" />

    <div className="mt-6 text-center text-xl font-bold text-foreground">
      {isBuy ? "خرید" : "فروش"} در انتظار تکمیل
    </div>

    <div className="mt-4 text-center text-xs leading-5 font-normal text-muted-foreground">
      معامله شما ثبت شده و در انتظار تکمیل توسط تامین‌کننده است. نتیجه نهایی در تاریخچه معاملات
      نمایش داده می‌شود.
    </div>

    <div className="mt-auto w-full lg:mt-6">
      <Link href="/wallet" className="mt-3 inline-block w-full">
        <Button variant="brand" className="h-14 w-full">
          <Wallet className="h-4 w-4" />
          دارایی های من
        </Button>
      </Link>
    </div>
  </ResultCardShell>
);
