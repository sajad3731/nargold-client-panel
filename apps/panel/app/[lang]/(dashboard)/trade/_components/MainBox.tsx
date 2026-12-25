import React, { type Dispatch, type SetStateAction } from "react";
import Link from "next/link";
import { Check, ChevronDown, History } from "lucide-react";

import {
  AccountType,
  CurrencyType,
  useLedgerGetUserBalanceNormalized,
  type OTCQuoteNormalized,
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

import StatefulText from "@/components/stateful-text/StatefulText";

import type { UnitOption } from "../page";
import LiveGoldPriceBar from "./LiveGoldPriceBar";
import SelectAsset from "./SelectAsset";
import { TRADE_CARD_CLASS, TRADE_CONTENT_OFFSET_CLASS, TRADE_FRAME_CLASS } from "./trade-layout";
import { computeTrade, currencyLabel } from "./trade-math";
import { TradeTypeIconButton, TradeTypeTabs } from "./TradeTypeSwitcher";

interface Props {
  mode: string;
  changeMode: (value: string) => void;
  unitOptions: UnitOption[];
  activeUnit: UnitOption;
  setActiveUnit: Dispatch<SetStateAction<UnitOption>>;
  changeSetp: (step: "FORM" | "CONFIRM") => void;
  amount: string;
  setAmount: Dispatch<SetStateAction<string>>;
  quote?: OTCQuoteNormalized;
  quoteLoading: boolean;
  /** Toman-amount tick size from the market config; caps decimals for TMN input. */
  quoteAmountTickSize?: string;
  /** Base (gram) tick size from the market config; caps decimals for GRAM input. */
  baseAmountTickSize?: string;
  baseCurrency: string;
  userUuid: string;
}

const MainBox = ({
  mode,
  changeMode,
  unitOptions,
  activeUnit,
  setActiveUnit,
  changeSetp,
  amount,
  setAmount,
  quote,
  quoteLoading,
  quoteAmountTickSize,
  baseAmountTickSize,
  baseCurrency,
  userUuid,
}: Props) => {
  const isBuy = mode === "buy";

  // Buy pays Toman cash (IRR account); sell spends the metal (base account).
  const balanceCurrency = (isBuy ? CurrencyType.IRR : baseCurrency) as CurrencyType;
  const balanceQuery = useLedgerGetUserBalanceNormalized(
    userUuid,
    balanceCurrency,
    AccountType.TRADE,
    { query: { enabled: !!userUuid } },
  );
  const balance = balanceQuery.data?.data.available;

  const math = computeTrade(amount, activeUnit.value, mode, quote, baseAmountTickSize);
  const equivalent = activeUnit.value === "TMN" ? math.grams : math.orderValueToman;

  // Max input decimals from the market tick size: Toman amounts use the
  // quote-amount tick size, grams use the base-amount tick size (currency
  // `precision` is display-only and not used to cap input). The stored
  // `amount` stays separator-free so computeTrade/ConfirmDetails can parse it;
  // separators are added only for display.
  const maxDecimals = getTickSizeDecimals(
    activeUnit.value === "TMN" ? quoteAmountTickSize : baseAmountTickSize,
  );

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAmount(normalizeAmountInput(e.target.value, maxDecimals));
  };

  const sumbitHandler = () => {
    changeSetp("CONFIRM");
  };

  // One message at a time. Priority: min size → max size → wallet. Null while
  // empty/incomplete so the user isn't nagged mid-typing; the submit button is
  // disabled whenever set.
  const formError = (() => {
    const entered = parsePositiveAmount(amount);
    if (entered == null) return null;
    const isGram = activeUnit.value === "GRAM";

    if (quote) {
      // Gram bounds are trimmed to the market base-amount tick decimals so the
      // message never shows more precision than the input itself allows.
      const gramDp = getTickSizeDecimals(baseAmountTickSize);
      const min = isGram
        ? decimalize(quote.min_amount).toDP(gramDp)
        : decimalize(quote.min_order_value);
      const max = isGram
        ? decimalize(quote.max_amount).toDP(gramDp)
        : decimalize(quote.max_order_value);
      const unitLabel = isGram ? "گرم" : "تومان";
      const action = isBuy ? "خرید" : "فروش";
      if (min.gt(0) && entered.lt(min)) {
        return `حداقل ${action} ${formatNumberWithCommas(min.toFixed())} ${unitLabel} است`;
      }
      if (max.gt(0) && entered.gt(max)) {
        return `حداکثر ${action} ${formatNumberWithCommas(max.toFixed())} ${unitLabel} است`;
      }
    }

    // Buy spends Toman; sell spends the metal. The input unit only changes how
    // we derive that cost: gram input is converted to payable Toman on buy and
    // compared to IRR, Toman input is converted to grams on sell and compared
    // to the metal account. Skip while the balance query is still pending so
    // an empty wallet is not flashed as an error mid-load.
    if (balanceQuery.isPending) return null;
    const available = decimalize(balance);
    let needed;
    if (isBuy) {
      needed = isGram ? decimalize(math.totalToman) : entered;
    } else {
      needed = isGram ? entered : decimalize(math.grams);
    }
    if (needed.gt(0) && needed.gt(available)) {
      return "موجودی شما کافی نمیباشد";
    }
    return null;
  })();

  return (
    <div className="w-full pb-4 lg:pb-10">
      <LiveGoldPriceBar currencyCode={baseCurrency} />
      <div className={cn("hidden lg:block", TRADE_FRAME_CLASS)}>
        <TradeTypeTabs current="market" />
      </div>
      <div className={cn(TRADE_CARD_CLASS, TRADE_CONTENT_OFFSET_CLASS)}>
        {/* -------select-asset--&---history-button------- */}
        <div className="flex w-full items-center justify-between">
          <SelectAsset />
          <div className="flex items-center gap-x-3">
            <TradeTypeIconButton current="market" />
            <Link href="/history?category=trade" className="h-6 w-6" aria-label="تاریخچه معاملات">
              <Button
                variant="ghost"
                aria-label="تاریخچه معاملات"
                className="h-6 w-6 p-0 hover:bg-transparent"
              >
                <History className="h-6! w-6! text-muted-foreground" />
              </Button>
            </Link>
          </div>
        </div>
        {/* ------side-tab----------------------------------------------- */}
        <Tabs
          value={mode}
          onValueChange={(v) => {
            changeMode(v);
          }}
          className="mt-4 flex w-full flex-col gap-4"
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
        {/* ------amount-and-balance------------------------------------- */}
        <div className="mt-4 w-full rounded-lg bg-primary-foreground p-4">
          {/* -----balance--- */}
          <div className="flex w-full items-center justify-between">
            <div className="text-xs font-bold text-foreground">مبلغ {isBuy ? "خرید" : "فروش"}</div>
            <div className="flex items-center gap-x-1">
              <div className="text-xs font-medium text-muted-foreground">
                موجودی {isBuy ? "" : currencyLabel(baseCurrency, "طلا")}:
              </div>
              <StatefulText className="text-xs font-medium text-muted-foreground">
                {balance}
              </StatefulText>
              <div className="text-xs font-medium text-muted-foreground">
                {isBuy ? "تومان" : "گرم"}
              </div>
            </div>
          </div>
          {/* ---input-and-unit--- */}
          <div className="mt-4 flex w-full items-center gap-x-5">
            <Input
              value={formatNumberWithCommas(amount)}
              onChange={handleAmountChange}
              inputMode="decimal"
              className="flex-1 border-none bg-transparent px-0 text-xl font-bold text-foreground outline-none [&::placeholder]:text-sm"
              placeholder={isBuy ? "مقدار خرید خود را وارد کنید" : "مبلغ فروش خود را وارد کنید"}
            />

            <DropdownMenu>
              <DropdownMenuTrigger className="w-12! border-none outline-none" asChild>
                <Button
                  variant="ghost"
                  className="w-12! border-none text-xs font-medium text-muted-foreground outline-none hover:bg-transparent"
                >
                  {activeUnit.name} <ChevronDown className="h-4 w-4 shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-40 bg-card">
                <div className="tex-sm w-full px-2 py-2 text-right">نحوه نمایش</div>
                <div className="w-full border-t border-border">
                  {unitOptions.map((item) => (
                    <DropdownMenuItem
                      key={item.value}
                      onClick={() => setActiveUnit(item)}
                      className="flex w-full cursor-pointer flex-row-reverse items-center gap-x-1 py-2"
                    >
                      {activeUnit.value === item.value ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <div className="w-4" />
                      )}
                      <div className="text-sm">{item.label}</div>
                    </DropdownMenuItem>
                  ))}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {/* ---amount-error--- */}
          {formError && (
            <div className="mt-2 w-full text-xs font-medium text-destructive">{formError}</div>
          )}
        </div>
        {/* ---------------------other-unit-Equivalent-------------- */}
        <div className="mt-4 flex w-full items-center justify-between">
          <div className="text-xs font-bold text-foreground">معادل</div>
          <div className="flex items-center gap-x-1">
            <StatefulText className="text-sm font-bold text-foreground">{equivalent}</StatefulText>
            <div className="text-xs font-medium text-muted-foreground">
              {activeUnit.value === "TMN" ? "گرم" : "تومان"}
            </div>
          </div>
        </div>
        {/* ----------------------------------fee-and-button----------------------------------- */}
        <div className="absolute right-0 bottom-0 w-full px-4 lg:static lg:px-0">
          {/* ----------------fee-and-pay-amount------------------- */}
          <div className="w-full rounded-lg border border-muted p-4 lg:mt-12">
            <div className="flex w-full items-center justify-between">
              <div className="text-xs font-normal text-muted-foreground">
                کارمزد {isBuy ? "و هزینه بیمه" : ""}:
              </div>
              <div className="flex items-center gap-x-1">
                <StatefulText className="text-xs font-normal text-muted-foreground">
                  {decimalize(math.feeToman).add(math.insuranceToman).toString()}
                </StatefulText>
                <div className="text-[10px] font-normal text-muted-foreground">تومان</div>
              </div>
            </div>
            <div className="mt-3 flex w-full items-center justify-between">
              <div className="text-xs font-bold text-foreground">
                مبلغ {isBuy ? "پرداختی" : "دریافتی"}
              </div>
              <div className="flex items-center gap-x-1">
                <StatefulText className="text-sm font-bold text-foreground">
                  {math.totalToman}
                </StatefulText>
                <div className="text-[10px] font-medium text-muted-foreground">تومان</div>
              </div>
            </div>
          </div>
          {/* ----------------submit-button------------------------ */}
          <Button
            size="lg"
            disabled={!amount || quoteLoading || !quote || !!formError}
            className={`mt-4 w-full ${
              isBuy ? "bg-success hover:bg-green-500" : "bg-destructive hover:bg-red-500"
            }`}
            onClick={sumbitHandler}
          >
            {isBuy ? "خرید" : "فروش"} {currencyLabel(baseCurrency, "طلا")}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MainBox;
