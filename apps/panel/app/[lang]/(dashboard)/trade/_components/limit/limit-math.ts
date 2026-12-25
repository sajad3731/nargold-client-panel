import type { LimitOrderParamsNormalized } from "@nargold/data";
import { decimalize, formatNumberWithCommas, parsePositiveAmount } from "@nargold/utils";

import { computeTrade, type TradeMath, type TradePricing } from "../trade-math";

export type LimitUnit = "TMN" | "GRAM";

/** Percent shortcuts under the price input: below market on buy, above on sell. */
export const LIMIT_PRICE_STEPS = [5, 10, 15] as const;

const fmt = (value: string) => formatNumberWithCommas(decimalize(value).toFixed());

/**
 * Figures of the limit form: the same formulas as the market form, priced at
 * the user's limit price with the limit-order fee terms.
 */
export function computeLimitTrade(
  amount: string,
  unit: LimitUnit,
  mode: string,
  limitPrice: string,
  params: LimitOrderParamsNormalized | undefined,
): TradeMath {
  const pricing: TradePricing | undefined =
    params && parsePositiveAmount(limitPrice) != null
      ? {
          applied_price: limitPrice,
          fee_rate: params.fee_rate,
          min_fee: params.minimum_fee_amount,
          insurance_fee_rate: params.insurance_fee_rate,
        }
      : undefined;
  return computeTrade(amount, unit, mode, pricing, params?.base_amount_tick_size);
}

/** `current_price` moved by `percent` (down on buy, up on sell), floored to the price tick. */
export function stepLimitPrice(
  params: LimitOrderParamsNormalized,
  percent: number,
  isBuy: boolean,
): string {
  const factor = decimalize(1).add(
    decimalize(percent)
      .div(100)
      .mul(isBuy ? -1 : 1),
  );
  const raw = decimalize(params.current_price).mul(factor);
  const tick = decimalize(params.price_tick_size);
  if (tick.lte(0)) return raw.toFixed(0);
  return raw.div(tick).floor().mul(tick).toFixed();
}

/** One message for the price input, or null while it is empty / valid. */
export function limitPriceError(
  limitPrice: string,
  params: LimitOrderParamsNormalized | undefined,
  isBuy: boolean,
): string | null {
  const price = parsePositiveAmount(limitPrice);
  if (price == null || !params) return null;
  const action = isBuy ? "خرید" : "فروش";
  if (params.min_limit_price != null && price.lt(params.min_limit_price)) {
    return `قیمت ${action} نمی‌تواند کمتر از ${fmt(params.min_limit_price)} تومان باشد.`;
  }
  if (params.max_limit_price != null && price.gt(params.max_limit_price)) {
    return `قیمت ${action} نمی‌تواند بیشتر از ${fmt(params.max_limit_price)} تومان باشد.`;
  }
  const tick = decimalize(params.price_tick_size);
  if (tick.gt(0) && !price.mod(tick).isZero()) {
    return `قیمت باید مضربی از ${fmt(params.price_tick_size)} تومان باشد.`;
  }
  return null;
}

type PositiveDecimal = NonNullable<ReturnType<typeof parsePositiveAmount>>;

/**
 * Order-value bounds as grams at `limitPrice`, on the base tick: the min rounds
 * up (never below one tick) and the max rounds down, so every quantity between
 * them passes the order-value check.
 */
function orderValueGramBounds(limitPrice: PositiveDecimal, params: LimitOrderParamsNormalized) {
  const tick = decimalize(params.base_amount_tick_size);
  const step = tick.gt(0) ? tick : decimalize(1);
  const minByValue = decimalize(params.min_order_value).div(limitPrice).div(step).ceil().mul(step);
  return {
    min: minByValue.gt(step) ? minByValue : step,
    max: decimalize(params.max_order_value).div(limitPrice).div(step).floor().mul(step),
  };
}

/**
 * Smallest amount the form accepts, in the input's own unit: the smallest
 * quantity on the base tick whose value reaches `min_order_value`. On a buy in
 * Toman it is what that quantity costs with the fee (floor applied) and
 * insurance, rounded up so typing it back yields that quantity.
 */
function minLimitAmount(
  unit: LimitUnit,
  isBuy: boolean,
  limitPrice: PositiveDecimal,
  params: LimitOrderParamsNormalized,
): { value: string; unitName: string } {
  const grams = orderValueGramBounds(limitPrice, params).min;
  if (unit === "GRAM") return { value: fmt(grams.toFixed()), unitName: "گرم" };
  const value = grams.mul(limitPrice);
  if (!isBuy) return { value: fmt(value.ceil().toFixed()), unitName: "تومان" };
  const rateFee = value.mul(params.fee_rate);
  const fee = rateFee.gt(params.minimum_fee_amount)
    ? rateFee
    : decimalize(params.minimum_fee_amount);
  const total = value.add(fee).add(value.mul(params.insurance_fee_rate));
  return { value: fmt(total.ceil().toFixed()), unitName: "تومان" };
}

/**
 * One message for the amount input, or null. Priority: too small for one tick
 * (after the fee floor) → min order value → max order value → (sell only)
 * metal balance in grams; pass `available` as undefined while the balance is
 * loading so an empty wallet is not flashed.
 */
export function limitAmountError({
  amount,
  unit,
  limitPrice,
  math,
  params,
  isBuy,
  available,
}: {
  amount: string;
  unit: LimitUnit;
  limitPrice: string;
  math: TradeMath;
  params: LimitOrderParamsNormalized | undefined;
  isBuy: boolean;
  available: string | undefined;
}): string | null {
  if (parsePositiveAmount(amount) == null || !params) return null;
  const action = isBuy ? "خرید" : "فروش";
  // An amount that floors to zero grams (below one tick, or a buy that the
  // minimum fee eats whole) would leave the button disabled with no reason.
  const price = parsePositiveAmount(limitPrice);
  if (price != null && decimalize(math.grams).lte(0)) {
    const min = minLimitAmount(unit, isBuy, price, params);
    return `حداقل ${unit === "GRAM" ? "مقدار" : "مبلغ"} ${action} ${min.value} ${min.unitName} است.`;
  }
  const orderValue = decimalize(math.orderValueToman);
  if (orderValue.gt(0)) {
    // In grams the bounds read in grams at the limit price; in Toman they stay Toman.
    const gramBounds =
      unit === "GRAM" && price != null ? orderValueGramBounds(price, params) : null;
    if (decimalize(params.min_order_value).gt(0) && orderValue.lt(params.min_order_value)) {
      return gramBounds
        ? `حداقل مقدار ${action} ${fmt(gramBounds.min.toFixed())} گرم است.`
        : `حداقل مقدار ${action} ${fmt(params.min_order_value)} تومان است.`;
    }
    if (decimalize(params.max_order_value).gt(0) && orderValue.gt(params.max_order_value)) {
      return gramBounds
        ? `حداکثر مقدار ${action} ${fmt(gramBounds.max.toFixed())} گرم است.`
        : `حداکثر مقدار ${action} ${fmt(params.max_order_value)} تومان است.`;
    }
  }
  // A buy the wallet cannot cover is still placeable: the proforma tops the
  // wallet up through the gateway first. Only a sell is capped by the balance.
  if (isBuy || available == null) return null;
  const needed = decimalize(math.grams);
  if (needed.gt(0) && needed.gt(available)) {
    return "مقدار سفارش از موجودی حساب شما بیشتر است.";
  }
  return null;
}
