import { rialToIrt, type Irt } from "@nargold/utils";

import { isRialCurrency, remapIrrCurrencyToIrt } from "../_common/remap-irr-currency";
import type { otcListQuotesForBaseResponseSuccess } from "../generated/api";
import type { ListQuotesForBaseOutputDTOV1 } from "../generated/model/listQuotesForBaseOutputDTOV1";
import type { OTCQuoteForBaseOutputDTOV1 } from "../generated/model/oTCQuoteForBaseOutputDTOV1";

/**
 * One active market pair for a base currency. Order values and the
 * quote-amount tick size are in the quote currency (Rial → Toman when IRR);
 * `base_amount_tick_size` stays in the base currency (grams).
 */
export interface OTCQuoteForBaseNormalized extends Omit<
  OTCQuoteForBaseOutputDTOV1,
  "min_order_value" | "max_order_value" | "quote_amount_tick_size"
> {
  min_order_value: Irt;
  max_order_value: Irt;
  quote_amount_tick_size: Irt;
}

export function normalizeOTCQuoteForBase(
  quote: OTCQuoteForBaseOutputDTOV1,
): OTCQuoteForBaseNormalized {
  const quoteIsRial = isRialCurrency(quote.quote_currency.code);
  const toToman = (value: string): Irt => (quoteIsRial ? rialToIrt(value) : (value as Irt));
  return {
    ...quote,
    quote_currency: remapIrrCurrencyToIrt(quote.quote_currency),
    min_order_value: toToman(quote.min_order_value),
    max_order_value: toToman(quote.max_order_value),
    quote_amount_tick_size: toToman(quote.quote_amount_tick_size),
  };
}

export interface ListQuotesForBaseNormalized extends Omit<ListQuotesForBaseOutputDTOV1, "quotes"> {
  quotes: OTCQuoteForBaseNormalized[];
}

export function normalizeListQuotesForBase(
  payload: ListQuotesForBaseOutputDTOV1,
): ListQuotesForBaseNormalized {
  return {
    ...payload,
    base_currency: remapIrrCurrencyToIrt(payload.base_currency),
    quotes: payload.quotes.map(normalizeOTCQuoteForBase),
  };
}

export interface OtcListQuotesForBaseResponseNormalized extends Omit<
  otcListQuotesForBaseResponseSuccess,
  "data"
> {
  data: ListQuotesForBaseNormalized;
}

export function normalizeOtcListQuotesForBaseResponse(
  response: otcListQuotesForBaseResponseSuccess,
): OtcListQuotesForBaseResponseNormalized {
  return { ...response, data: normalizeListQuotesForBase(response.data) };
}
