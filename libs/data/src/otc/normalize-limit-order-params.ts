import { divIrt, type Irt } from "@nargold/utils";

import { isRialCurrency } from "../_common/remap-irr-currency";
import type { otcGetLimitOrderParamsResponseSuccess } from "../generated/api";
import type { LimitOrderParamsOutputDTOV1 } from "../generated/model/limitOrderParamsOutputDTOV1";

const RIAL_PER_TMN = 10;

/**
 * Limit-order form data for one market side. The response carries no currency
 * meta, so the quote currency comes from the request: when it is IRR, every
 * price, order value, fee floor and the quote tick are converted Rial → Toman
 * EXACTLY (no rounding), so the band, the tick and the bounds stay the ones the
 * backend enforces. `base_amount_tick_size` is grams and stays as-is.
 */
export type LimitOrderParamsNormalized = Omit<
  LimitOrderParamsOutputDTOV1,
  | "current_price"
  | "price_tick_size"
  | "quote_amount_tick_size"
  | "min_order_value"
  | "max_order_value"
  | "min_limit_price"
  | "max_limit_price"
  | "minimum_fee_amount"
> & {
  current_price: Irt;
  price_tick_size: Irt;
  quote_amount_tick_size: Irt;
  min_order_value: Irt;
  max_order_value: Irt;
  min_limit_price: Irt | null;
  max_limit_price: Irt | null;
  minimum_fee_amount: Irt;
};

export function normalizeLimitOrderParams(
  params: LimitOrderParamsOutputDTOV1,
  quoteCurrencyType: string,
): LimitOrderParamsNormalized {
  const quoteIsRial = isRialCurrency(quoteCurrencyType);
  const conv = (value: string): Irt => (quoteIsRial ? divIrt(value, RIAL_PER_TMN) : (value as Irt));
  const convNullable = (value: string | null | undefined): Irt | null =>
    value == null ? null : conv(value);

  return {
    ...params,
    current_price: conv(params.current_price),
    price_tick_size: conv(params.price_tick_size),
    quote_amount_tick_size: conv(params.quote_amount_tick_size),
    min_order_value: conv(params.min_order_value),
    max_order_value: conv(params.max_order_value),
    min_limit_price: convNullable(params.min_limit_price),
    max_limit_price: convNullable(params.max_limit_price),
    minimum_fee_amount: conv(params.minimum_fee_amount),
  };
}

export interface OtcGetLimitOrderParamsResponseNormalized extends Omit<
  otcGetLimitOrderParamsResponseSuccess,
  "data"
> {
  data: LimitOrderParamsNormalized;
}

export function normalizeOtcGetLimitOrderParamsResponse(
  response: otcGetLimitOrderParamsResponseSuccess,
  quoteCurrencyType: string,
): OtcGetLimitOrderParamsResponseNormalized {
  return { ...response, data: normalizeLimitOrderParams(response.data, quoteCurrencyType) };
}
