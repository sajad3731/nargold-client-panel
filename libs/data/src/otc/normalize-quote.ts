import { rialToIrt, type Irt } from "@nargold/utils";

import { isRialCurrency, remapIrrCurrencyToIrt } from "../_common/remap-irr-currency";
import type { otcGetQuoteResponseSuccess } from "../generated/api";
import type { OTCQuoteOutputDTOV1 } from "../generated/model/oTCQuoteOutputDTOV1";

/**
 * A live OTC quote. Prices and order *values* are denominated in the quote
 * currency — when that is IRR they are Rial and converted to Toman. The order
 * *amounts* (`min_amount`/`max_amount`) are in the base currency (e.g. grams)
 * and left untouched; `fee_rate` and `change_24h` are rates/percentages.
 *
 * Values are typed `Irt` because the platform always quotes in IRR; a non-IRR
 * quote (not used today) is passed through unconverted.
 */
export interface OTCQuoteNormalized extends Omit<
  OTCQuoteOutputDTOV1,
  "applied_price" | "market_price" | "min_order_value" | "max_order_value"
> {
  applied_price: Irt;
  market_price: Irt;
  min_order_value: Irt;
  max_order_value: Irt;
  /**
   * Floor on the quote-currency fee, from the spec's `minimum_fee_amount`.
   * Converted Rial → Toman when IRR. The charged fee is
   * `max(order_value × fee_rate, min_fee)` — see `computeTrade`.
   */
  min_fee: Irt;
}

export function normalizeOTCQuote(quote: OTCQuoteOutputDTOV1): OTCQuoteNormalized {
  const quoteIsRial = isRialCurrency(quote.quote_currency.code);
  const toToman = (value: string): Irt => (quoteIsRial ? rialToIrt(value) : (value as Irt));
  return {
    ...quote,
    base_currency: remapIrrCurrencyToIrt(quote.base_currency),
    quote_currency: remapIrrCurrencyToIrt(quote.quote_currency),
    applied_price: toToman(quote.applied_price),
    market_price: toToman(quote.market_price),
    min_order_value: toToman(quote.min_order_value),
    max_order_value: toToman(quote.max_order_value),
    min_fee: toToman(quote.minimum_fee_amount),
  };
}

export interface OtcGetQuoteResponseNormalized extends Omit<otcGetQuoteResponseSuccess, "data"> {
  data: OTCQuoteNormalized;
}

export function normalizeOtcGetQuoteResponse(
  response: otcGetQuoteResponseSuccess,
): OtcGetQuoteResponseNormalized {
  return { ...response, data: normalizeOTCQuote(response.data) };
}
