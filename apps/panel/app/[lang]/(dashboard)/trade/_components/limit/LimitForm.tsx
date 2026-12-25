"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import Link from "next/link";
import { Check, ChevronDown, History } from "lucide-react";

import {
  useOtcSearchBaseCurrencies,
  type CurrencyType,
  type LimitOrderParamsNormalized,
} from "@nargold/data";
import {
  Button,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Input,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@nargold/uikit";
import {
  decimalize,
  formatNumberWithCommas,
  getTickSizeDecimals,
  normalizeAmountInput,
  parsePositiveAmount,
} from "@nargold/utils";

import { AssetLogo } from "@/components/asset-logo";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

import { buildTradeHref, LIMIT_ORDERS_HREF, replaceTradeHref } from "../order-type";
import { AssetsOptionsModal } from "../SelectAsset";
import { RemoveCircleIcon } from "../trade-icons";
import { TRADE_CARD_CLASS } from "../trade-layout";
import { currencyLabel } from "../trade-math";
import { TradeTypeTrigger } from "../TradeTypeSwitcher";
import {
  computeLimitTrade,
  LIMIT_PRICE_STEPS,
  limitAmountError,
  limitPriceError,
  stepLimitPrice,
  type LimitUnit,
} from "./limit-math";

const UNIT_OPTIONS: ReadonlyArray<{ value: LimitUnit; label: string; name: string }> = [
  { value: "TMN", label: "نمایش به تومان", name: "تومان" },
  { value: "GRAM", label: "نمایش به گرم", name: "گرم" },
];

const toPersianDigits = (value: number) => value.toLocaleString("fa-IR");

interface Props {
  mode: "buy" | "sell";
  baseCurrency: CurrencyType;
  params?: LimitOrderParamsNormalized;
  paramsLoading: boolean;
  /** Why the market params failed to load (the API's message); undefined while they load fine. */
  paramsError?: string;
  retryParams: () => void;
  /** Toman on buy, grams on sell; undefined while loading. */
  available?: string;
  limitPrice: string;
  setLimitPrice: Dispatch<SetStateAction<string>>;
  amount: string;
  setAmount: Dispatch<SetStateAction<string>>;
  unit: LimitUnit;
  setUnit: Dispatch<SetStateAction<LimitUnit>>;
  onSubmit: () => void;
}

const LimitForm = ({
  mode,
  baseCurrency,
  params,
  paramsLoading,
  paramsError,
  retryParams,
  available,
  limitPrice,
  setLimitPrice,
  amount,
  setAmount,
  unit,
  setUnit,
  onSubmit,
}: Props) => {
  const isBuy = mode === "buy";
  const action = isBuy ? "خرید" : "فروش";
  const asset = currencyLabel(baseCurrency, "طلا");

  const math = computeLimitTrade(amount, unit, mode, limitPrice, params);
  const priceError = limitPriceError(limitPrice, params, isBuy);
  const amountError = limitAmountError({
    amount,
    unit,
    limitPrice,
    math,
    params,
    isBuy,
    available,
  });

  const priceDecimals = getTickSizeDecimals(params?.price_tick_size);
  const amountDecimals = getTickSizeDecimals(
    unit === "TMN" ? params?.quote_amount_tick_size : params?.base_amount_tick_size,
  );

  // The form can only place an order the backend will accept: the market must
  // allow limit orders and the user must be under the open-order cap.
  const blockReason = (() => {
    if (!params) return null;
    if (!params.is_limit_order_enabled) {
      return `ثبت سفارش ${action} با قیمت مشخص برای این بازار فعال نیست.`;
    }
    if (params.max_open_orders > 0 && params.open_orders_count >= params.max_open_orders) {
      return `به سقف ${toPersianDigits(params.max_open_orders)} سفارش فعال رسیده‌اید. برای ثبت سفارش جدید، یکی از سفارش‌های فعال را لغو کنید.`;
    }
    return null;
  })();

  const canSubmit =
    !!params &&
    !blockReason &&
    parsePositiveAmount(limitPrice) != null &&
    decimalize(math.grams).gt(0) &&
    !priceError &&
    !amountError &&
    available != null;

  const equivalent = unit === "TMN" ? math.grams : math.orderValueToman;
  const tomanPlaceholder = isBuy ? "کل مبلغ پرداختی شما" : "مبلغ فروش شما";
  const amountPlaceholder = unit === "TMN" ? tomanPlaceholder : `مقدار ${asset} مورد نظر شما`;
  const balanceUnit = isBuy ? "تومان" : "گرم";

  // Tapping the balance fills it in its own unit: Toman on buy, grams on sell.
  const fillBalance = () => {
    if (available == null) return;
    const balanceInputUnit: LimitUnit = isBuy ? "TMN" : "GRAM";
    const tick = isBuy ? params?.quote_amount_tick_size : params?.base_amount_tick_size;
    setUnit(balanceInputUnit);
    setAmount(decimalize(available).toDP(getTickSizeDecimals(tick)).toFixed());
  };

  return (
    <div className={cn(TRADE_CARD_CLASS, "flex flex-col gap-4")}>
      {/* ------header (mobile)------ */}
      <div className="flex w-full items-center justify-between lg:hidden">
        <TradeTypeTrigger current="limit" />
        <Link href={LIMIT_ORDERS_HREF} aria-label="تاریخچه سفارش‌ها" className="size-6">
          <History className="size-6 text-muted-foreground" />
        </Link>
      </div>

      {/* ------side tabs + asset------ */}
      <div className="flex w-full items-stretch gap-2.5">
        <Tabs
          value={mode}
          onValueChange={(value) =>
            replaceTradeHref(
              buildTradeHref({ mode: value, metalType: baseCurrency, type: "limit" }),
            )
          }
          className="flex-1"
          dir="rtl"
        >
          <TabsList className="h-10 w-full rounded-lg bg-secondary p-1">
            <TabsTrigger
              value="buy"
              className={cn(
                "h-full flex-1 rounded-md text-sm font-medium transition-all",
                "data-[state=active]:bg-[#22C55E33] data-[state=active]:text-green-500 data-[state=active]:shadow-sm",
                "data-[state=inactive]:text-muted-foreground",
              )}
            >
              خرید
            </TabsTrigger>
            <TabsTrigger
              value="sell"
              className={cn(
                "h-full flex-1 rounded-md text-sm font-medium transition-all",
                "data-[state=active]:bg-[#F8717133] data-[state=active]:text-destructive data-[state=active]:shadow-sm",
                "data-[state=inactive]:text-muted-foreground",
              )}
            >
              فروش
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <AssetPill baseCurrency={baseCurrency} />
      </div>

      {/* ------limit price------ */}
      <div
        className={cn(
          "flex w-full flex-col gap-3 rounded-lg border bg-primary-foreground p-4",
          priceError ? "border-destructive" : "border-border",
        )}
      >
        <div className="flex w-full items-center gap-3">
          <Input
            value={formatNumberWithCommas(limitPrice)}
            onChange={(e) => setLimitPrice(normalizeAmountInput(e.target.value, priceDecimals))}
            inputMode="decimal"
            aria-invalid={!!priceError}
            placeholder={`قیمت مورد نظر شما برای ${action}`}
            className={cn(
              "h-7 flex-1 border-none bg-transparent px-0 text-xl font-bold tracking-[-0.6px] shadow-none outline-none focus-visible:ring-0 [&::placeholder]:text-sm [&::placeholder]:font-medium",
              priceError ? "text-destructive" : "text-foreground",
            )}
          />
          <div className="flex shrink-0 items-center gap-3">
            {limitPrice ? (
              <button
                type="button"
                aria-label="پاک کردن قیمت"
                onClick={() => setLimitPrice("")}
                className="text-foreground"
              >
                <RemoveCircleIcon className="size-5" />
              </button>
            ) : null}
            <span className="text-xs font-medium text-muted-foreground">تومان</span>
          </div>
        </div>
        {priceError && <div className="text-xs font-medium text-destructive">{priceError}</div>}
        <div className="h-px w-full bg-border" />
        <div className="flex w-full items-center gap-2">
          {LIMIT_PRICE_STEPS.map((percent) => (
            <button
              key={percent}
              type="button"
              disabled={!params}
              onClick={() => {
                if (params) setLimitPrice(stepLimitPrice(params, percent, isBuy));
              }}
              className="flex-1 rounded-md bg-secondary px-1 py-2 text-xs font-normal text-secondary-foreground disabled:opacity-50"
            >
              {toPersianDigits(percent)}٪ {isBuy ? "پایین‌تر" : "بالاتر"}
            </button>
          ))}
        </div>
      </div>

      {/* ------amount------ */}
      <div
        className={cn(
          "flex w-full flex-col gap-3 rounded-lg border bg-primary-foreground p-4",
          amountError ? "border-destructive" : "border-transparent",
        )}
      >
        <div className="flex h-7 w-full items-center gap-3">
          <Input
            value={formatNumberWithCommas(amount)}
            onChange={(e) => setAmount(normalizeAmountInput(e.target.value, amountDecimals))}
            inputMode="decimal"
            aria-invalid={!!amountError}
            placeholder={amountPlaceholder}
            className={cn(
              "h-7 flex-1 border-none bg-transparent px-0 text-xl font-bold tracking-[-0.6px] shadow-none outline-none focus-visible:ring-0 [&::placeholder]:text-sm [&::placeholder]:font-medium",
              amountError ? "text-destructive" : "text-foreground",
            )}
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-auto shrink-0 gap-1 border-none p-0 text-xs font-medium text-muted-foreground outline-none hover:bg-transparent"
              >
                {UNIT_OPTIONS.find((option) => option.value === unit)?.name}
                <ChevronDown className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-40 bg-card">
              <div className="w-full px-2 py-2 text-right text-sm">نحوه نمایش</div>
              <div className="w-full border-t border-border">
                {UNIT_OPTIONS.map((option) => (
                  <DropdownMenuItem
                    key={option.value}
                    onClick={() => {
                      if (option.value === unit) return;
                      setUnit(option.value);
                      setAmount("");
                    }}
                    className="flex w-full cursor-pointer flex-row-reverse items-center gap-x-1 py-2"
                  >
                    {unit === option.value ? <Check className="size-4" /> : <div className="w-4" />}
                    <div className="text-sm">{option.label}</div>
                  </DropdownMenuItem>
                ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {amountError && <div className="text-xs font-medium text-destructive">{amountError}</div>}
        <div className="h-px w-full bg-border" />
        <div className="flex w-full items-center justify-between">
          <div className="text-xs font-medium text-muted-foreground">
            موجودی {isBuy ? "" : `${asset} `}در دسترس:
          </div>
          <button
            type="button"
            onClick={fillBalance}
            disabled={available == null}
            className="flex items-center gap-1 border-b border-dashed border-muted-foreground"
          >
            <StatefulText className="text-xs font-medium text-foreground opacity-90">
              {available}
            </StatefulText>
            <span className="text-xs font-medium text-muted-foreground">{balanceUnit}</span>
          </button>
        </div>
      </div>

      {/* ------equivalent------ */}
      <div className="flex w-full items-center justify-between">
        <div className="text-xs font-semibold text-foreground">معادل</div>
        <div className="flex items-center gap-1">
          <StatefulText className="text-sm font-semibold text-foreground">
            {equivalent}
          </StatefulText>
          <span className="text-xs font-medium text-muted-foreground">
            {unit === "TMN" ? "گرم" : "تومان"}
          </span>
        </div>
      </div>

      {paramsError != null && (
        <button
          type="button"
          onClick={retryParams}
          className="w-full rounded-lg border border-destructive p-3 text-right text-xs leading-5 font-medium text-destructive"
        >
          <span className="block">{paramsError}</span>
          <span className="block underline">تلاش دوباره</span>
        </button>
      )}
      {blockReason && (
        <div className="w-full rounded-lg border border-amber-500 p-3 text-xs leading-5 font-medium text-amber-500">
          {blockReason}
        </div>
      )}

      {/* ------fee + submit------ */}
      <div className="mt-auto flex w-full flex-col gap-4 lg:mt-8">
        <div className="flex w-full flex-col gap-3 rounded-lg border border-muted p-4">
          <div className="flex w-full items-center justify-between">
            <div className="text-xs font-normal text-muted-foreground">
              {isBuy ? "کارمزد و بیمه:" : "کارمزد:"}
            </div>
            <div className="flex items-center gap-1">
              <StatefulText className="text-xs font-normal text-muted-foreground">
                {decimalize(math.feeToman).add(math.insuranceToman).toFixed(0)}
              </StatefulText>
              <span className="text-[10px] font-normal text-muted-foreground">تومان</span>
            </div>
          </div>
          <div className="flex w-full items-center justify-between">
            <div className="text-xs font-bold text-foreground">
              مبلغ {isBuy ? "پرداختی" : "دریافتی"}
            </div>
            <div className="flex items-center gap-1">
              <StatefulText className="text-sm font-bold text-foreground">
                {math.totalToman}
              </StatefulText>
              <span className="text-xs font-medium text-muted-foreground">تومان</span>
            </div>
          </div>
        </div>
        <Button
          size="lg"
          disabled={!canSubmit || paramsLoading}
          onClick={onSubmit}
          className={cn(
            "w-full font-medium text-primary-foreground",
            isBuy ? "bg-success hover:bg-green-500" : "bg-destructive hover:bg-red-500",
          )}
        >
          ثبت سفارش {action}
        </Button>
      </div>
    </div>
  );
};

export default LimitForm;

/** Base-currency picker beside the side tabs ("طلا ▾" with its coin). */
const AssetPill = ({ baseCurrency }: { baseCurrency: CurrencyType }) => {
  const [open, setOpen] = useState(false);
  const { userUuid } = useProfileUser();
  const basesQuery = useOtcSearchBaseCurrencies(userUuid);
  const base = basesQuery.data?.data?.bases.find((item) => item.currency.code === baseCurrency);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-[100px] shrink-0 items-center justify-center gap-1 rounded-lg border border-border bg-gradient-to-t from-neutral-200 to-background py-1 pr-1 pl-2 dark:from-neutral-800"
      >
        <AssetLogo src={base?.currency.logo_url} size={24} />
        <span className="text-xs font-bold text-primary">
          {currencyLabel(baseCurrency, base?.currency.persian_name ?? "طلا")}
        </span>
        <ChevronDown className="size-4 text-muted-foreground" />
      </button>
      <AssetsOptionsModal isOpen={open} onClose={() => setOpen(false)} />
    </>
  );
};
