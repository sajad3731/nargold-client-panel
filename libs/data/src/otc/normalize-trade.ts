import { decimalize, rialToIrt, type Irt } from "@nargold/utils";

import { isRialCurrency, remapIrrCurrencyToIrt } from "../_common/remap-irr-currency";
import type { otcGetTradeResponseSuccess, otcSearchTradesResponseSuccess } from "../generated/api";
import type { OTCTradeOutputDTOV1 } from "../generated/model/oTCTradeOutputDTOV1";
import type { SearchOTCTradesOutputDTOV1 } from "../generated/model/searchOTCTradesOutputDTOV1";
import { TradeSideType } from "../generated/model/tradeSideType";

/**
 * A persisted OTC trade. Currency of the input/output amounts is side-dependent:
 *   BUY  → input is quote (Rial/Toman), output is base (grams)
 *   SELL → input is base (grams),       output is quote (Rial/Toman)
 * Quote-currency fields (price, total, the quote-side amount, value_in_irr) are
 * converted Rial → Toman; base-side amounts (grams) are left untouched.
 * Consumers must label amounts by `side`.
 */
export interface OTCTradeNormalized extends Omit<
  OTCTradeOutputDTOV1,
  | "input_amount"
  | "expected_output_amount"
  | "output_amount"
  | "applied_price"
  | "total_value"
  | "value_in_irr"
  | "limit_price"
> {
  input_amount: string;
  expected_output_amount: string;
  output_amount: string | null;
  applied_price: Irt;
  total_value: Irt;
  value_in_irt: Irt | null;
  discount_amount_irt: Irt | null;
  /** Limit orders only: Toman per base gram the order fires at. */
  limit_price: Irt | null;
}

export function normalizeOTCTrade(trade: OTCTradeOutputDTOV1): OTCTradeNormalized {
  const quoteIsRial = isRialCurrency(trade.quote_currency.code);
  const isBuy = trade.side === TradeSideType.BUY;
  const conv = (value: string): string => (quoteIsRial ? rialToIrt(value) : value);
  const convNullable = (value: string | null): string | null => {
    if (value == null) return null;
    return quoteIsRial ? rialToIrt(value) : value;
  };

  const { value_in_irr, ...rest } = trade;
  return {
    ...rest,
    base_currency: remapIrrCurrencyToIrt(trade.base_currency),
    quote_currency: remapIrrCurrencyToIrt(trade.quote_currency),
    // BUY pays quote (input) for base (output); SELL is the reverse.
    input_amount: isBuy ? conv(trade.input_amount) : decimalize(trade.input_amount).toFixed(),
    expected_output_amount: isBuy
      ? trade.expected_output_amount
      : conv(trade.expected_output_amount),
    output_amount: isBuy
      ? decimalize(trade.output_amount).toFixed()
      : convNullable(trade.output_amount),
    applied_price: (quoteIsRial ? rialToIrt(trade.applied_price) : trade.applied_price) as Irt,
    total_value: (quoteIsRial ? rialToIrt(trade.total_value) : trade.total_value) as Irt,
    value_in_irt: value_in_irr == null ? null : rialToIrt(value_in_irr),
    fee_amount: decimalize(trade.fee_amount).dividedBy(10).toFixed(0),
    discount_amount_irt: trade.discount_amount ? rialToIrt(trade.discount_amount) : null,
    limit_price: trade.limit_price == null ? null : (conv(trade.limit_price) as Irt),
    insurance_fee_amount: decimalize(trade.insurance_fee_amount).dividedBy(10).toFixed(),
  };
}

export interface OtcGetTradeResponseNormalized extends Omit<otcGetTradeResponseSuccess, "data"> {
  data: OTCTradeNormalized;
}

export function normalizeOtcGetTradeResponse(
  response: otcGetTradeResponseSuccess,
): OtcGetTradeResponseNormalized {
  return { ...response, data: normalizeOTCTrade(response.data) };
}

export interface SearchOTCTradesNormalized extends Omit<SearchOTCTradesOutputDTOV1, "items"> {
  items: OTCTradeNormalized[];
}

export function normalizeSearchOTCTrades(
  payload: SearchOTCTradesOutputDTOV1,
): SearchOTCTradesNormalized {
  return { ...payload, items: payload.items.map(normalizeOTCTrade) };
}

export interface OtcSearchTradesResponseNormalized extends Omit<
  otcSearchTradesResponseSuccess,
  "data"
> {
  data: SearchOTCTradesNormalized;
}

export function normalizeOtcSearchTradesResponse(
  response: otcSearchTradesResponseSuccess,
): OtcSearchTradesResponseNormalized {
  return { ...response, data: normalizeSearchOTCTrades(response.data) };
}
