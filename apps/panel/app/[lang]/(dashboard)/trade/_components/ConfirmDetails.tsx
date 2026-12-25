"use client";

import {
  useCallback,
  useEffect,
  useState,
  useTransition,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, PercentCircle, Plus, Trash2 } from "lucide-react";

import {
  CurrencyType,
  normalizeTradePreview,
  OTCInputUnitType,
  useOtcCreateTrade,
  useOtcPreviewTrade,
  type OTCQuoteNormalized,
  type TradePreviewNormalized,
  type TradeSideType,
} from "@nargold/data";
import { Button, cn, pressable, Skeleton, Spinner } from "@nargold/uikit";
import { decimalize, formatNumberWithCommas, irtToRial } from "@nargold/utils";

import { AssetLogo } from "@/components/asset-logo";
import { useOfflineGate } from "@/components/offline-gate";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useInvalidateAfterTrade } from "@/lib/api";
import { isStillValid, useExpiryRefresh } from "@/lib/hooks/use-expiry-refresh";
import { useInteractionPrefetch } from "@/lib/navigation/prefetch";

import type { UnitOption } from "../page";
import DiscountCodeModal from "./DiscountCodeModal";
import { computeTrade, currencyLabel, resolveTradeFee } from "./trade-math";

interface Props {
  changeSetp: (step: "FORM" | "CONFIRM") => void;
  mode: string;
  amount: string;
  activeUnit: UnitOption;
  quote?: OTCQuoteNormalized;
  /** Base (gram) tick size from the market config; floors the create amount. */
  baseAmountTickSize?: string;
  /** Re-prices the quote; used when the proforma outlives its quote token. */
  refetchQuote: () => void;
  discountCode: string;
  setDiscountCode: Dispatch<SetStateAction<string>>;
  userUuid: string;
  baseCurrency: CurrencyType;
  side: TradeSideType;
}

type PreviewState = {
  preview: TradePreviewNormalized | null;
  /**
   * Discount code the *currently displayed* proforma was priced with.
   *
   * Lets a silent re-price (expiry, new quote token) be told apart from the
   * user changing the code: only the latter should blank the figures. Stored
   * with the proforma so a render always sees a matching pair.
   */
  code: string;
};

const NO_PREVIEW: PreviewState = { preview: null, code: "" };

const ConfirmDetails = ({
  changeSetp,
  mode,
  amount,
  activeUnit,
  quote,
  baseAmountTickSize,
  refetchQuote,
  discountCode,
  setDiscountCode,
  userUuid,
  baseCurrency,
  side,
}: Props) => {
  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
  const router = useRouter();
  const invalidateAfterTrade = useInvalidateAfterTrade();
  // React Query clears `isPending` the moment `onSuccess` returns, which is
  // long before the result route has painted. A transition keeps its own
  // pending flag raised until the new route commits, so the confirm button
  // stays busy for the whole wait instead of going idle mid-navigation.
  const [isNavigating, startNavigation] = useTransition();
  const prefetchRoute = useInteractionPrefetch();
  // networkMode: 'online' PAUSES a mutation offline instead of failing it, so
  // an ungated confirm would spin forever and fire the trade later.
  const offline = useOfflineGate();
  const isBuy = mode === "buy";
  // Asset noun (طلا / نقره) for the proforma copy, from the traded base currency.
  const asset = currencyLabel(quote?.base_currency.code ?? "", "طلا");
  // Local math gives the floored base quantity sent to the API and a fallback
  // while the proforma is in flight; displayed figures come from the preview.
  const math = computeTrade(amount, activeUnit.value, mode, quote, baseAmountTickSize);

  // How the entered `amount` is denominated for the API. TMN → QUOTE (rial),
  // anything else → BASE (grams). QUOTE amount is rial, so convert from Toman.
  const isQuoteInput = activeUnit.value === "TMN";
  const inputUnit = isQuoteInput ? OTCInputUnitType.QUOTE : OTCInputUnitType.BASE;
  const payloadAmount = isQuoteInput ? irtToRial(amount || 0) : math.grams;

  // Pull the result page's client chunk while the user reads the proforma. Its
  // uuid is not known until the trade exists, so warm the route with a sentinel
  // segment: a prefetch only fetches the payload for the route, it never runs
  // the page component, so the sentinel is inert and simply names the chunk.
  useEffect(() => {
    prefetchRoute("/trade/result/prefetch-warm");
  }, [prefetchRoute]);

  const [{ preview, code: previewCode }, setPreviewState] = useState<PreviewState>(NO_PREVIEW);
  const previewTrade = useOtcPreviewTrade({
    mutation: {
      onSuccess: (res, variables) => {
        setPreviewState({
          preview: normalizeTradePreview(res.data),
          code: variables.data.discount_code ?? "",
        });
      },
    },
  });

  const requestPreview = useCallback(
    (quoteToken: string) => {
      previewTrade.mutate({
        userUuid,
        data: {
          quote_token: quoteToken,
          amount: payloadAmount,
          input_unit: inputUnit,
          discount_code: discountCode || null,
        },
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- previewTrade identity is stable per render of this hook
    [userUuid, payloadAmount, inputUnit, discountCode],
  );

  // (Re)fetch the proforma whenever the priced inputs change.
  useEffect(() => {
    if (!quote || !math.grams || Number(math.grams) <= 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- drop the proforma when the inputs stop being priceable
      setPreviewState(NO_PREVIEW);
      return;
    }
    requestPreview(quote.quote_token);
  }, [quote?.quote_token, requestPreview, quote, math.grams]);

  /**
   * The proforma expires on its own clock, so re-price before it lapses rather
   * than letting the user confirm against figures the server has dropped.
   *
   * It is minted from a quote token, so a stale token would just fail: if the
   * quote is also close to expiring, re-price the quote instead and let the
   * effect above issue the proforma against the fresh token. Both paths keep
   * the existing `preview` on screen — nothing is cleared, so no figure blanks
   * and no skeleton appears.
   */
  const refreshPreview = useCallback(() => {
    if (!quote || !math.grams || Number(math.grams) <= 0) return;
    if (!isStillValid(quote.expires_at)) {
      refetchQuote();
      return;
    }
    requestPreview(quote.quote_token);
  }, [quote, math.grams, refetchQuote, requestPreview]);

  useExpiryRefresh(preview?.expires_at, refreshPreview);

  const createTrade = useOtcCreateTrade({
    mutation: {
      onSuccess: (res) => {
        // Create only schedules the fill: the response carries the trade uuid
        // and nothing else, so there is no trade to seed the detail cache with.
        // The result screen fetches by uuid and polls until the background
        // execution reaches a terminal status.
        const uuid = res.data?.trade_uuid;
        if (!uuid) return;

        // Create already blocked the funds, so balance, history and the
        // remaining ceiling are wrong before the fill even lands. Marking them
        // stale is synchronous, so by the time we navigate every one of them
        // will refetch on its next mount — but the returned promise only
        // settles once the currently-mounted ones have refetched over the
        // network, and waiting on that would delay the result screen for data
        // it does not even render. Fire it and go; the result screen
        // invalidates again once the trade actually fills.
        void invalidateAfterTrade();

        startNavigation(() => {
          router.push(`/trade/result/${uuid}`);
        });
      },
    },
  });

  const closeDiscountModal = () => {
    setIsDiscountModalOpen(false);
  };

  // The proforma is the authority on the code: validation at entry time can be
  // outdated by the time the trade is priced (usage caps, expiry, market/side
  // change), so a rejected code is surfaced and never sent on to create.
  //
  // "Is the displayed proforma about the code the user currently has entered?"
  // is a question about the DISPLAYED proforma, not about whether a request
  // happens to be in flight. Keying it on `isPending` would blank every figure
  // during a silent expiry re-price too, which is exactly what must not happen.
  const currentCode = discountCode || "";
  const previewMatchesCode = preview != null && previewCode === currentCode;

  // Only a re-price for a DIFFERENT code invalidates what is on screen. An
  // expiry refresh re-prices the same code, so the figures stay put and update
  // in place when the response lands.
  const lastPricedCode = previewTrade.variables?.data.discount_code ?? "";

  /**
   * Is the in-flight proforma going to REPLACE what is displayed?
   *
   * Only when its inputs differ from the ones the visible figures were priced
   * with — which on this screen means the discount code, since the amount and
   * the side are fixed once the form hands over (changing either goes back to
   * MainBox, which unmounts this component and clears `preview`).
   *
   * An expiry re-price sends the SAME inputs, so what is on screen stays
   * correct and authoritative for the whole round trip. That is the difference
   * between "stale, do not act on this" and "about to be refreshed": the first
   * must block the confirm, the second must be invisible.
   */
  const repriceSupersedesDisplay = previewTrade.isPending && lastPricedCode !== previewCode;
  const discountPreviewPending = !!discountCode && repriceSupersedesDisplay;
  const discountApplied = !!discountCode && previewMatchesCode && preview?.discount_valid === true;
  const discountRejected =
    !!discountCode && previewMatchesCode && preview?.discount_valid === false;

  // Prefer the server proforma; fall back to local math until it arrives.
  // Math fallbacks also size the loading skeletons so the slot does not jump.
  // Fee is max(rate-based, min_fee). A discount may legitimately pull fee_net
  // below the floor, so the net is only clamped when no code is applied.
  //
  // The proforma states a floor only when the payload carries one (the spec
  // declares none), in which case `min_fee` is null and the quote's
  // `minimum_fee_amount` is the authority. This chain only works because the
  // preview normalizer keeps that field nullable instead of defaulting it to
  // "0" — a "0" would win here and silently drop the floor.
  const minFee = preview?.min_fee ?? quote?.min_fee ?? "0";
  const orderValueToman = preview?.gross_value ?? math.orderValueToman;
  const feeGrossRaw = preview?.fee_gross ?? math.feeToman;
  const feeNetRaw = preview?.fee_net ?? math.feeToman;
  const feeGross = resolveTradeFee(feeGrossRaw, minFee, orderValueToman);
  const feeToman = discountApplied
    ? feeNetRaw
    : resolveTradeFee(feeNetRaw, minFee, orderValueToman);
  const feeDelta = decimalize(feeToman).sub(feeNetRaw);
  const previewTotal = isBuy ? preview?.total_payable : preview?.output_amount;
  const totalRaw = preview ? previewTotal : math.totalToman;
  const totalToman = isBuy
    ? decimalize(totalRaw).add(feeDelta).toFixed(0)
    : decimalize(totalRaw).sub(feeDelta).toFixed(0);

  const d = {
    pricePerGram: preview?.unit_price ?? math.pricePerGram,
    grams: preview
      ? decimalize(isBuy ? preview.output_amount : preview.total_payable).toFixed()
      : math.grams,
    orderValueToman,
    feeToman,
    feeGross,
    totalToman,
  };
  const showGrossFee =
    discountApplied &&
    d.feeGross != null &&
    !decimalize(d.feeGross).eq(decimalize(d.feeToman ?? 0));
  const discountAmount = discountApplied ? preview.discount_amount : null;
  const insuranceAmount =
    preview?.insurance_amount && Number(preview.insurance_amount) > 0
      ? preview.insurance_amount
      : null;
  // First paint (and discount re-price) must not show local-math fallbacks —
  // those figures are only authoritative once the proforma returns.
  const previewLoading = !preview && !previewTrade.isError;
  const valuesLoading = previewLoading || discountPreviewPending;
  const showInsuranceRow =
    insuranceAmount != null ||
    (valuesLoading &&
      isBuy &&
      (decimalize(quote?.insurance_fee_rate ?? 0).gt(0) || decimalize(math.insuranceToman).gt(0)));

  const onConfirm = () => {
    if (!quote) return;
    createTrade.mutate({
      userUuid,
      data: {
        quote_token: quote.quote_token,
        // Execute the exact base quantity the proforma resolved (grams).
        amount: preview?.amount ?? math.grams,
        input_unit: inputUnit,
        discount_code: discountApplied ? discountCode : null,
      },
    });
  };

  return (
    <>
      <div className="w-full pt-4 pb-4 lg:pt-8 lg:pb-10">
        <div className="mx-auto flex w-full max-w-[500px] items-center justify-between px-4 lg:px-0">
          <Button
            variant="ghost"
            className="px-0 text-xs font-medium text-muted-foreground hover:bg-transparent"
            onClick={() => {
              changeSetp("FORM");
            }}
          >
            <ChevronRight className="h-4 w-4 text-muted-foreground" /> بازگشت
          </Button>
          {/* <Button variant={"ghost"} className="w-6 h-6 p-0 hover:bg-transparent">
            <CircleQuestionMark className="w-6! h-6! text-muted-foreground" />
          </Button> */}
        </div>
        {/* ---------details---------------------------- */}
        <div className="relative mx-auto mt-4 flex h-[calc(100dvh-224px)] w-full max-w-[500px] flex-col rounded-3xl bg-background px-4 lg:h-fit lg:p-6">
          <div className="text-xl font-bold text-foreground">
            پیش فاکتور {isBuy ? "خرید" : "فروش"} {asset}
          </div>

          <div
            className={`relative mt-4 flex w-full gap-x-2 ${isBuy ? "flew-row" : "flex-row-reverse"} items-center justify-center`}
          >
            <div className="relative z-1 flex flex-1 flex-col items-center rounded-2xl bg-primary-foreground p-4">
              <AssetLogo src={quote?.quote_currency.logo_url} size={36} />
              <div className="mt-4 text-center text-xs leading-4 font-normal text-muted-foreground">
                مبلغ {isBuy ? "پرداختی" : "دریافتی"} (تومان)
              </div>
              <div className="mt-2 flex h-7 items-center justify-center">
                <SkeletonValue isLoading={valuesLoading}>
                  <StatefulText className="text-center text-lg leading-7 font-medium text-foreground">
                    {d.totalToman}
                  </StatefulText>
                </SkeletonValue>
              </div>
            </div>
            <div className="relative z-1 flex flex-1 flex-col items-center rounded-2xl bg-primary-foreground p-4">
              <AssetLogo src={quote?.base_currency.logo_url} size={36} />
              <div className="mt-4 text-center text-xs leading-4 font-normal text-muted-foreground">
                {isBuy ? ` ${asset} دریافتی‌ (گرم)` : "مقدار فروش‌ (گرم)"}
              </div>
              <div className="mt-2 flex h-7 items-center justify-center">
                <SkeletonValue isLoading={valuesLoading}>
                  <StatefulText className="text-center text-lg leading-7 font-medium text-foreground">
                    {d.grams}
                  </StatefulText>
                </SkeletonValue>
              </div>
            </div>
            <div className="absolute z-2 flex h-8 w-8 items-center justify-center rounded-full bg-muted">
              <ArrowLeft className="h-4 w-4 text-foreground" />
            </div>
          </div>

          <div className="mt-6 flex w-full flex-col">
            <ConfirmDetailsDataRow
              title={isBuy ? `قیمت ${asset} در لحظه خرید` : `قیمت ${asset} در لحظه فروش`}
            >
              <DataValue value={d.pricePerGram} unit="تومان" isLoading={valuesLoading} />
            </ConfirmDetailsDataRow>

            <ConfirmDetailsDataRow
              title={isBuy ? `مقدار ${asset} دریافتی` : `مقدار ${asset} پرداختی`}
            >
              <DataValue value={d.grams} unit="گرم" isLoading={valuesLoading} />
            </ConfirmDetailsDataRow>

            <ConfirmDetailsDataRow title={isBuy ? `مبلغ خرید` : `مبلغ فروش`}>
              <DataValue value={d.orderValueToman} unit="تومان" isLoading={valuesLoading} />
            </ConfirmDetailsDataRow>

            <ConfirmDetailsDataRow title={isBuy ? `کارمزد خرید` : `کارمزد فروش `}>
              <DataValue
                value={d.feeToman}
                struckValue={showGrossFee ? d.feeGross : null}
                unit="تومان"
                isLoading={valuesLoading}
              />
            </ConfirmDetailsDataRow>

            {showInsuranceRow ? (
              <ConfirmDetailsDataRow title="هزینه بیمه و نگهداری:">
                <DataValue
                  value={insuranceAmount ?? math.insuranceToman}
                  unit="تومان"
                  isLoading={valuesLoading}
                />
              </ConfirmDetailsDataRow>
            ) : null}

            <ConfirmDetailsDataRow
              title={isBuy ? `مبلغ کل خرید` : `مبلغ دریافتی`}
              titleClassName="text-sm! text-foreground! leading-5!"
            >
              <div className="flex h-5 items-center gap-x-1">
                <SkeletonValue isLoading={valuesLoading}>
                  <StatefulText className="text-sm leading-5 font-medium text-foreground">
                    {d.totalToman}
                  </StatefulText>
                </SkeletonValue>
                <div className="text-sm leading-5 font-medium text-foreground">تومان</div>
              </div>
            </ConfirmDetailsDataRow>
          </div>

          <div className="mt-auto w-full pt-4 lg:mt-6">
            {isBuy && (
              <div
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-lg border p-4",
                  discountRejected ? "border-destructive" : "border-muted",
                )}
                aria-busy={discountPreviewPending}
                {...pressable(() => {
                  if (discountPreviewPending) return;
                  setIsDiscountModalOpen(true);
                })}
              >
                <div className="flex items-center gap-x-3">
                  <PercentCircle
                    className={cn("h-5 w-5", discountApplied ? "text-brand" : "text-foreground")}
                  />
                  {discountPreviewPending ? (
                    <div className="min-h-10">
                      <div className="flex h-4 items-center">
                        <Skeleton className="h-3 w-52 max-w-full rounded-full" />
                      </div>
                      <div className="mt-2 flex h-4 items-center">
                        <Skeleton className="h-3 w-28 rounded-full" />
                      </div>
                    </div>
                  ) : (
                    <div className="min-h-10">
                      <div className="text-xs leading-4 font-medium text-primary">
                        {discountCode && discountAmount
                          ? `${formatNumberWithCommas(discountAmount)} تومان از کارمزد خرید شما کسر شد.`
                          : "وارد کردن کد تخفیف"}
                      </div>
                      <div
                        className={`mt-2 text-xs leading-4 font-normal ${
                          discountRejected ? "text-destructive" : "text-muted-foreground"
                        }`}
                      >
                        {discountApplied
                          ? `کد تخفیف: ${discountCode}`
                          : "کد تخفیف خود را وارد کنید"}
                      </div>
                    </div>
                  )}
                </div>
                {discountCode ? (
                  <button
                    type="button"
                    aria-label="حذف کد تخفیف"
                    className="border-none! text-muted-foreground outline-none!"
                    onClick={(e) => {
                      // Don't reopen the modal on remove.
                      e.stopPropagation();
                      setDiscountCode("");
                    }}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                ) : (
                  <Plus className="h-5 w-5 text-foreground" />
                )}
              </div>
            )}
            <Button
              className="mt-4 w-full font-medium"
              disabled={
                !quote ||
                previewLoading ||
                // Block only on a proforma that will REPLACE the figures (and
                // the code verdict) on screen — never execute against those.
                // A silent expiry re-price sends the same inputs and leaves the
                // displayed proforma valid, so it must not disable the button:
                // the whole point of refreshing early is that the user never
                // notices it happening.
                repriceSupersedesDisplay ||
                createTrade.isPending ||
                isNavigating ||
                offline.isOffline
              }
              onClick={onConfirm}
            >
              {createTrade.isPending || isNavigating ? (
                <Spinner className="h-4 w-4" />
              ) : (
                `تایید و ${isBuy ? "پرداخت" : "فروش"}`
              )}
            </Button>
            {offline.notice}
          </div>
        </div>
      </div>

      <DiscountCodeModal
        isOpen={isDiscountModalOpen}
        onClose={closeDiscountModal}
        initialCode={discountCode}
        userUuid={userUuid}
        baseCurrency={baseCurrency}
        quoteCurrency={CurrencyType.IRR}
        side={side}
        onApply={(code) => {
          setDiscountCode(code);
          closeDiscountModal();
        }}
      />
    </>
  );
};

export default ConfirmDetails;

const SkeletonValue = ({ isLoading, children }: { isLoading: boolean; children: ReactNode }) => (
  <span className="relative inline-block max-w-full align-middle">
    <span className={cn("block", isLoading && "invisible")}>{children}</span>
    {isLoading ? (
      <Skeleton aria-hidden className="pointer-events-none absolute inset-0 rounded-full" />
    ) : null}
  </span>
);

const DataValue = ({
  value,
  unit,
  struckValue,
  isLoading = false,
}: {
  value: string | null;
  unit: string;
  struckValue?: string | null;
  isLoading?: boolean;
}) => (
  <div className="flex h-4 items-center gap-x-1">
    <SkeletonValue isLoading={isLoading}>
      <StatefulText className="text-xs leading-4 font-medium text-foreground">{value}</StatefulText>
    </SkeletonValue>
    {struckValue ? (
      <StatefulText className="text-xs leading-4 font-medium text-muted-foreground line-through">
        {struckValue}
      </StatefulText>
    ) : null}
    <div className="text-xs leading-4 font-medium text-muted-foreground">{unit}</div>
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
      <div
        className={`text-xs leading-4 font-medium text-muted-foreground ${titleClassName ?? ""}`}
      >
        {title}
      </div>
      {children}
    </div>
  );
};
