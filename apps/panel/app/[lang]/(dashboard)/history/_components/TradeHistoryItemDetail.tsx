"use client";

import React, { useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Loader2, ReceiptText, X } from "lucide-react";
import { useReactToPrint } from "react-to-print";

import { OTCTradeStatusType, TradeSideType, type OTCTradeNormalized } from "@nargold/data";
import { Button } from "@nargold/uikit";
import { decimalize, formatDate } from "@nargold/utils";

import { AssetLogo } from "@/components/asset-logo";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { invoiceFont } from "@/components/invoice-font/invoice-font";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

import Invoice from "../../trade/_components/Invoice";

interface Props {
  trade: OTCTradeNormalized | null;
  isOpen: boolean;
  onClose: () => void;
}

const TradeHistoryItemDetail = ({ trade, isOpen, onClose }: Props) => {
  const isBuy = trade?.side === TradeSideType.BUY;
  const isSuccess = trade?.status_type === OTCTradeStatusType.COMPLETED;
  const gramsAmount = isBuy
    ? decimalize(trade?.output_amount).toFixed()
    : decimalize(trade?.input_amount).toFixed();

  const invoiceRef = useRef<HTMLDivElement>(null);
  const [isPrinting, setIsPrinting] = useState(false);

  const { fullName } = useProfileUser();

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

  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-primary">
            جزئیات {isBuy ? "خرید" : "فروش"} {trade?.base_currency.persian_name}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-6! w-6! items-center justify-center border-none! text-foreground outline-0! transition-colors"
            aria-label="بستن"
          >
            <X className="h-5! w-5!" />
          </button>
        </div>
      }
      dialogContentClassName="lg:max-w-[390px]"
      showCloseButton={false}
    >
      {trade && (
        <div className="w-full">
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
                {isBuy ? `${trade.base_currency.persian_name} دریافتی‌ (گرم)` : "مقدار فروش‌ (گرم)"}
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
              <DataValue value={trade.applied_price} unit="تومان" />
            </ConfirmDetailsDataRow>

            <ConfirmDetailsDataRow
              title={
                isBuy
                  ? `مقدار ${trade.base_currency.persian_name} دریافتی`
                  : `مقدار ${trade.base_currency.persian_name} پرداختی`
              }
            >
              <DataValue value={gramsAmount ?? null} unit="گرم" />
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

            <ConfirmDetailsDataRow title={isBuy ? `کارمزد خرید` : `کارمزد فروش`}>
              <div className="flex items-center gap-x-1">
                <StatefulText className="text-xs font-medium text-foreground">
                  {decimalize(trade.fee_amount).toFixed()}
                </StatefulText>
                <div className="text-xs font-medium text-muted-foreground">تومان</div>
              </div>
            </ConfirmDetailsDataRow>

            {isBuy && (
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
            {isBuy && isSuccess && (
              <Button variant="secondary" className="mt-6 h-14 w-full" onClick={handlePrintClick}>
                {isPrinting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ReceiptText className="h-4 w-4" />
                )}
                {isPrinting ? "در حال آماده‌سازی..." : "دانلود فاکتور"}
              </Button>
            )}

            <Button variant="outline" className="mt-3 h-14 w-full" onClick={onClose}>
              بازگشت
            </Button>
          </div>
        </div>
      )}
    </DrawerOrModal>
  );
};

export default TradeHistoryItemDetail;

const DataValue = ({ value, unit }: { value: string | null; unit: string }) => (
  <div className="flex items-center gap-x-1">
    <StatefulText className="text-xs font-medium text-foreground">{value}</StatefulText>
    <div className="text-xs font-medium text-muted-foreground">{unit}</div>
  </div>
);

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
