"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { BadgePercent, ChevronLeft, ChevronRight, CircleAlert, Trash2, Wallet } from "lucide-react";

import {
  CurrencyType,
  getApiErrorMessage,
  OTCInputUnitType,
  useOtcCreateLimitOrderSerialized,
  useOtcPreviewLimitOrderSerialized,
  type CreateLimitOrderInputIrt,
  type LimitOrderParamsNormalized,
  type TradePreviewNormalized,
  type TradeSideType,
} from "@nargold/data";
import { Button, cn, Skeleton, Spinner, Switch } from "@nargold/uikit";
import { decimalize, formatNumberWithCommas } from "@nargold/utils";

import { useOfflineGate } from "@/components/offline-gate";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useInvalidateAfterLimitOrder } from "@/lib/api";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";

import DiscountCodeModal from "../DiscountCodeModal";
import { currencyLabel, resolveTradeFee } from "../trade-math";
import { computeLimitTrade, type LimitUnit } from "./limit-math";
import { LimitProformaCard, type LimitSummary } from "./LimitProformaCard";
import type { LimitResultState } from "./LimitResult";

interface Props {
  mode: "buy" | "sell";
  baseCurrency: CurrencyType;
  side: TradeSideType;
  userUuid: string;
  params: LimitOrderParamsNormalized;
  limitPrice: string;
  amount: string;
  unit: LimitUnit;
  /** Available Toman in the wallet (buy only; undefined while loading). */
  walletAvailable?: string;
  discountCode: string;
  setDiscountCode: Dispatch<SetStateAction<string>>;
  onBack: () => void;
  onResult: (result: LimitResultState) => void;
}

type PreviewState = { preview: TradePreviewNormalized | null; code: string };
const NO_PREVIEW: PreviewState = { preview: null, code: "" };

const LimitConfirm = ({
  mode,
  baseCurrency,
  side,
  userUuid,
  params,
  limitPrice,
  amount,
  unit,
  walletAvailable,
  discountCode,
  setDiscountCode,
  onBack,
  onResult,
}: Props) => {
  const isBuy = mode === "buy";
  const asset = currencyLabel(baseCurrency, "طلا");
  const offline = useOfflineGate();
  const invalidateAfterLimitOrder = useInvalidateAfterLimitOrder();
  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
  const [useWallet, setUseWallet] = useState(true);

  // The order is priced at a fixed limit price, so the proforma never goes
  // stale on its own: it is fetched once per input set (and per discount code).
  const body: CreateLimitOrderInputIrt = {
    base_currency_type: baseCurrency,
    quote_currency_type: CurrencyType.IRR,
    side,
    input_unit: unit === "TMN" ? OTCInputUnitType.QUOTE : OTCInputUnitType.BASE,
    amount,
    limit_price: limitPrice,
  };

  const [{ preview, code: previewCode }, setPreviewState] = useState<PreviewState>(NO_PREVIEW);
  // Failures are shown inline with a retry, so the global toast stays quiet.
  const previewOrder = useOtcPreviewLimitOrderSerialized({
    mutation: {
      ...SUPPRESS_ERROR_TOAST.mutation,
      onSuccess: (res, variables) => {
        setPreviewState({ preview: res.data, code: variables.data.discount_code ?? "" });
      },
    },
  });

  useEffect(() => {
    previewOrder.mutate({
      userUuid,
      data: { ...body, discount_code: isBuy && discountCode ? discountCode : null },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-price only when the priced inputs change; `body` is rebuilt from them every render
  }, [userUuid, discountCode, limitPrice, amount, unit, side, baseCurrency]);

  // Failures land on the result screen, which shows the message itself.
  const createOrder = useOtcCreateLimitOrderSerialized(SUPPRESS_ERROR_TOAST);

  // Fallback figures (form math) only size the skeletons; the shown figures
  // always come from the proforma.
  const math = computeLimitTrade(amount, unit, mode, limitPrice, params);
  const currentCode = isBuy ? discountCode : "";
  const previewMatchesCode = preview != null && previewCode === currentCode;
  const discountApplied = isBuy && !!discountCode && previewMatchesCode && preview.discount_valid;
  const discountRejected =
    isBuy && !!discountCode && previewMatchesCode && preview.discount_valid === false;
  const repricing = previewOrder.isPending;
  const valuesLoading = !previewMatchesCode;

  // Fee floor: same rule as the market proforma. A valid discount may pull the
  // fee under the floor, so the floor applies only without one.
  const minFee = preview?.min_fee ?? params.minimum_fee_amount;
  const orderValue = preview?.gross_value ?? math.orderValueToman;
  const feeNetRaw = preview?.fee_net ?? math.feeToman;
  const feeNet = discountApplied ? feeNetRaw : resolveTradeFee(feeNetRaw, minFee, orderValue);
  const feeDelta = decimalize(feeNet).sub(feeNetRaw);
  const insurance = isBuy ? (preview?.insurance_amount ?? math.insuranceToman) : "0";
  // The paid total grows with a floor-raised fee; the received total shrinks.
  const signedFeeDelta = isBuy ? feeDelta : feeDelta.neg();
  const previewTotal = isBuy ? preview?.total_payable : preview?.output_amount;
  const total =
    previewTotal == null
      ? math.totalToman
      : decimalize(previewTotal).add(signedFeeDelta).toFixed(0);
  const feeGross = preview ? resolveTradeFee(preview.fee_gross, minFee, orderValue) : null;

  const summary: LimitSummary = {
    limitPrice: preview?.unit_price ?? limitPrice,
    grams: preview
      ? decimalize(isBuy ? preview.output_amount : preview.total_payable).toFixed()
      : math.grams,
    orderValue,
    fee: decimalize(feeNet).add(insurance).toFixed(0),
    feeGross:
      discountApplied && feeGross != null && !decimalize(feeGross).eq(feeNet)
        ? decimalize(feeGross).add(insurance).toFixed(0)
        : null,
    total,
    lifetimeDays: params.max_lifetime_days,
  };

  const orderBody: CreateLimitOrderInputIrt = {
    ...body,
    discount_code: discountApplied ? discountCode : null,
  };

  // Buy payment split. Wallet on: the wallet pays what it can and the gateway
  // the rest. Wallet off: the gateway pays everything. Sell never pays.
  const walletBalance = decimalize(walletAvailable ?? 0);
  const totalDue = decimalize(total);
  let ipgAmount = decimalize(0);
  if (isBuy) {
    const uncovered = useWallet ? totalDue.sub(walletBalance) : totalDue;
    if (uncovered.gt(0)) ipgAmount = uncovered;
  }
  const needsIpg = ipgAmount.gt(0);

  /*
   * Gateway payment (IPG alone or IPG + wallet) is placed by the backend: one
   * request starts the payment intent with the order attached and returns the
   * gateway `redirect_url`. After the gateway, the shared IPG return page
   * sends the user to the order history. The panel keeps no order of its own
   * and places nothing on return.
   *
   * TODO(ADR-9): wire that request here once it is in the swagger (send
   * `orderBody` and the wallet choice, then `window.location.assign` the
   * returned `redirect_url`). Until then a gateway payment cannot be started
   * and the button stays disabled with a notice.
   */
  const ipgUnavailable = needsIpg;

  // Paid in full from the wallet: placing the order blocks the funds at once.
  const onConfirm = () => {
    if (needsIpg) return;
    createOrder.mutate(
      { userUuid, data: orderBody },
      {
        onSuccess: (res) => {
          // Placing the order blocked its input funds and added an OPEN order.
          void invalidateAfterLimitOrder();
          onResult({
            status: "success",
            summary,
            metalLogoUrl: res.data.base_currency.logo_url,
            expiresAt: res.data.expires_at ?? null,
          });
        },
        onError: (error) => {
          onResult({ status: "error", message: getApiErrorMessage(error, "fa") });
        },
      },
    );
  };

  let confirmLabel = "ثبت سفارش فروش";
  if (isBuy) confirmLabel = needsIpg ? "پرداخت اینترنتی" : "پرداخت کیف پول";

  return (
    <>
      <div className="w-full pt-4 pb-4 lg:pt-8 lg:pb-10">
        <div className="mx-auto flex w-full max-w-[500px] items-center justify-between px-4 lg:px-0">
          <Button
            variant="ghost"
            className="px-0 text-xs font-medium text-muted-foreground hover:bg-transparent"
            onClick={onBack}
          >
            <ChevronRight className="size-4 text-muted-foreground" /> بازگشت
          </Button>
        </div>

        <div className="relative mx-auto mt-4 flex h-[calc(100dvh-224px)] w-full max-w-[500px] flex-col gap-4 rounded-3xl bg-card px-4 pt-2 lg:h-fit lg:p-6">
          <div className="text-xl leading-7 font-bold tracking-[-0.6px] text-foreground">
            پیش فاکتور سفارش {isBuy ? "خرید" : "فروش"} {asset}
          </div>

          <LimitProformaCard
            metalCode={baseCurrency}
            metalLogoUrl={preview?.base_currency.logo_url}
            isBuy={isBuy}
            asset={asset}
            summary={summary}
            isLoading={valuesLoading && !previewOrder.isError}
          />

          {previewOrder.isError && !preview && (
            <button
              type="button"
              onClick={() =>
                previewOrder.mutate({
                  userUuid,
                  data: { ...body, discount_code: isBuy && discountCode ? discountCode : null },
                })
              }
              className="w-full rounded-lg border border-destructive p-3 text-right text-xs font-medium text-destructive"
            >
              {getApiErrorMessage(previewOrder.error, "fa")} برای تلاش دوباره بزنید.
            </button>
          )}

          {isBuy ? (
            <div
              className={cn(
                "flex w-full items-center justify-between rounded-lg border p-4",
                discountRejected ? "border-destructive" : "border-muted",
              )}
            >
              <button
                type="button"
                disabled={repricing}
                onClick={() => setIsDiscountModalOpen(true)}
                className="flex flex-1 items-center gap-3 text-right"
              >
                <BadgePercent
                  className={cn("size-6", discountApplied ? "text-brand" : "text-primary")}
                />
                {repricing && !!discountCode && previewCode !== discountCode ? (
                  <Skeleton className="h-3 w-40 rounded-full" />
                ) : (
                  <span className="flex flex-col gap-1">
                    <span className="text-sm leading-5 font-medium text-primary">
                      {discountApplied && decimalize(preview.discount_amount).gt(0)
                        ? `${formatNumberWithCommas(preview.discount_amount)} تومان از کارمزد شما کسر شد.`
                        : "کد تخفیف دارید؟"}
                    </span>
                    {discountCode ? (
                      <span
                        className={cn(
                          "text-xs leading-4",
                          discountRejected ? "text-destructive" : "text-muted-foreground",
                        )}
                      >
                        {discountRejected
                          ? "این کد تخفیف برای این سفارش معتبر نیست."
                          : `کد تخفیف: ${discountCode}`}
                      </span>
                    ) : null}
                  </span>
                )}
              </button>
              {discountCode ? (
                <button
                  type="button"
                  aria-label="حذف کد تخفیف"
                  onClick={() => setDiscountCode("")}
                  className="text-muted-foreground"
                >
                  <Trash2 className="size-5" />
                </button>
              ) : (
                <ChevronLeft className="size-5 text-foreground" />
              )}
            </div>
          ) : (
            <div className="flex w-full items-start gap-2 rounded-lg border border-amber-500 p-4 text-amber-500">
              <CircleAlert className="mt-0.5 size-4 shrink-0" />
              <p className="text-xs leading-6 font-medium">
                {formatNumberWithCommas(summary.grams)} گرم از دارایی {asset} شما تا پایان اعتبار
                این سفارش بلوکه می‌شود. با لغو سفارش، این مقدار دوباره در دسترس شما قرار می‌گیرد.
              </p>
            </div>
          )}

          {isBuy ? (
            <div className="mt-auto flex w-full items-center gap-3 rounded-lg border border-muted p-4">
              <Wallet className="size-6 shrink-0 text-foreground" />
              <div className="flex flex-1 items-center gap-1">
                <span className="text-xs text-muted-foreground">کیف پول:</span>
                <StatefulText className="text-sm font-semibold text-primary">
                  {walletAvailable}
                </StatefulText>
                <span className="text-xs text-muted-foreground">تومان</span>
              </div>
              <Switch
                dir="ltr"
                checked={useWallet}
                onCheckedChange={setUseWallet}
                aria-label="پرداخت از کیف پول"
              />
            </div>
          ) : null}

          <div
            className={cn(
              "flex w-full flex-col gap-4 border-t border-muted pt-4 pb-4 lg:mt-2 lg:pb-0",
              !isBuy && "mt-auto",
            )}
          >
            {isBuy ? (
              <div className="flex w-full items-center justify-between">
                <div className="text-sm font-bold text-foreground">مبلغ قابل پرداخت</div>
                <div className="flex items-center gap-1">
                  <StatefulText className="text-sm font-bold text-foreground">
                    {needsIpg ? ipgAmount.toFixed(0) : total}
                  </StatefulText>
                  <span className="text-xs text-muted-foreground">تومان</span>
                </div>
              </div>
            ) : null}
            <Button
              className="w-full font-medium"
              disabled={
                !preview ||
                !previewMatchesCode ||
                repricing ||
                createOrder.isPending ||
                ipgUnavailable ||
                (isBuy && walletAvailable == null) ||
                offline.isOffline
              }
              onClick={onConfirm}
            >
              {createOrder.isPending ? <Spinner className="size-4" /> : confirmLabel}
            </Button>
            {ipgUnavailable ? (
              <p className="text-center text-xs leading-5 text-muted-foreground">
                پرداخت اینترنتی برای سفارش با قیمت مشخص به‌زودی فعال می‌شود. فعلاً سفارش را با
                موجودی کیف پول ثبت کنید.
              </p>
            ) : null}
            {offline.notice}
          </div>
        </div>
      </div>

      {isBuy ? (
        <DiscountCodeModal
          isOpen={isDiscountModalOpen}
          onClose={() => setIsDiscountModalOpen(false)}
          initialCode={discountCode}
          userUuid={userUuid}
          baseCurrency={baseCurrency}
          quoteCurrency={CurrencyType.IRR}
          side={side}
          onApply={(code) => {
            setDiscountCode(code);
            setIsDiscountModalOpen(false);
          }}
        />
      ) : null}
    </>
  );
};

export default LimitConfirm;
