import { decimalize, getTickSizeDecimals } from "@nargold/utils";

/**
 * Pricing inputs of {@link computeTrade}: the live quote on the market form,
 * the user's limit price plus the limit-order fee terms on the limit form.
 * Every money field is Toman (already normalized).
 */
export interface TradePricing {
  applied_price: string;
  fee_rate: string;
  min_fee?: string | null;
  insurance_fee_rate?: string | null;
}

export interface TradeMath {
  /** Toman price per base gram (already normalized). */
  pricePerGram: string;
  /** Base quantity in grams, floored to the market tick. */
  grams: string;
  /** Gross gold value in Toman (grams × price), before fee/insurance. */
  orderValueToman: string;
  /** Fee in Toman: max(orderValue × fee_rate, min_fee). */
  feeToman: string;
  /** Insurance in Toman (orderValue × insurance_rate). Buy only; 0 on sell. */
  insuranceToman: string;
  /** Buy: order + fee + insurance (payable). Sell: order − fee (receivable). */
  totalToman: string;
}

/**
 * Number of decimal places the base quantity is floored to. `tickSize` is the
 * market `base_amount_tick_size` (e.g. "0.0001"), so the decimal-place count is
 * its fractional-digit count (0.0001 → 4). Currency `precision` is display-only
 * and is not used here. Mirrors the backend's `_floor_to_tick`: we never round
 * up, so the charged amount can never exceed the funds blocked and a buy/quote
 * residual is never negative.
 */
function baseDecimals(tickSize?: string): number {
  return getTickSizeDecimals(tickSize);
}

/**
 * Final fee is max(rate-based fee, min_fee). Zero when there is no order so an
 * empty form never shows the floor.
 */
export function resolveTradeFee(
  rateBasedFee: string,
  minFee: string | undefined,
  orderValue: string,
): string {
  const ov = decimalize(orderValue);
  if (ov.isZero()) return decimalize(0).toFixed(0);
  const fee = decimalize(rateBasedFee);
  const min = decimalize(minFee ?? 0);
  return (min.gt(fee) ? min : fee).toFixed(0);
}

/**
 * Derive the figures shared across MainBox / ConfirmDetails from the entered
 * amount, the display unit, the side, and the live quote. Mirrors the backend
 * `_compute_trade_math`:
 *
 *   BUY  / TMN  : g = floor( T / (P · (1 + f + ins)) )   (T is total payable)
 *   SELL / TMN  : g = floor( T / P )                      (T is gross gold value)
 *   ·/GRAM      : g = floor( amount )
 *
 * The base quantity is ALWAYS tick-floored before any money is derived. Money:
 *   orderValue = g · P
 *   fee        = max(orderValue · fee_rate, min_fee)   (0 when orderValue is 0)
 *   insurance  = orderValue · insurance_rate   (buy only; 0 on sell)
 *   buy total  = orderValue + fee + insurance
 *   sell total = orderValue − fee
 *
 * BUY/TMN grams are first solved with the percentage fee. If that fee lands
 * below `min_fee`, grams are re-solved with the constant min fee so the
 * entered Toman stays the total payable:
 *   T = g · P · (1 + ins) + min_fee
 *
 * Conventions:
 * - `quote.applied_price` is Toman per base gram (already normalized).
 * - `quote.fee_rate` / `insurance_fee_rate` are fractions (0.005 = 0.5%) and
 *   already side-specific (the quote is requested per side).
 * - `quote.min_fee` is Toman (already normalized) and comes from the quote's
 *   `minimum_fee_amount`.
 * - Grams are floored to `baseAmountTickSize` (market `base_amount_tick_size`),
 *   not currency `precision`.
 * - The create body `amount` is the floored BASE quantity (grams).
 */
export function computeTrade(
  amount: string,
  unit: string,
  side: string,
  quote: TradePricing | undefined,
  baseAmountTickSize?: string,
): TradeMath {
  const isBuy = side === "buy";
  const price = decimalize(quote?.applied_price ?? 0);
  const feeRate = decimalize(quote?.fee_rate ?? 0);
  const minFee = decimalize(quote?.min_fee ?? 0);
  const insuranceRate = isBuy ? decimalize(quote?.insurance_fee_rate ?? 0) : decimalize(0);
  const entered = decimalize(amount || 0);
  const dp = baseDecimals(baseAmountTickSize);

  let gramsUnrounded;
  if (unit === "GRAM") {
    gramsUnrounded = entered;
  } else if (isBuy) {
    // BUY/TMN: back out grams from the total payable (price + fee + insurance).
    const denom = price.mul(decimalize(1).add(feeRate).add(insuranceRate));
    gramsUnrounded = denom.isZero() ? decimalize(0) : entered.div(denom);
  } else {
    // SELL/TMN: the entered Toman is the gross gold value.
    gramsUnrounded = price.isZero() ? decimalize(0) : entered.div(price);
  }

  let grams = gramsUnrounded.toDP(dp);
  let orderValue = grams.mul(price);
  let fee = orderValue.mul(feeRate);

  if (!orderValue.isZero() && fee.lt(minFee) && unit !== "GRAM" && isBuy && !price.isZero()) {
    // Re-solve grams so the entered Toman remains the total payable:
    // T = g · P · (1 + ins) + min_fee
    const denomMin = price.mul(decimalize(1).add(insuranceRate));
    const remainder = entered.sub(minFee);
    gramsUnrounded =
      remainder.lte(0) || denomMin.isZero() ? decimalize(0) : remainder.div(denomMin);
    grams = gramsUnrounded.toDP(dp);
    orderValue = grams.mul(price);
  }

  fee = decimalize(
    resolveTradeFee(orderValue.mul(feeRate).toFixed(0), minFee.toFixed(), orderValue.toFixed(0)),
  );

  const insurance = orderValue.mul(insuranceRate);
  const total = isBuy ? orderValue.add(fee).add(insurance) : orderValue.sub(fee);

  return {
    pricePerGram: price.toFixed(0),
    // Already tick-floored via toDP(dp); toFixed() drops padding zeros
    // ("2.1000" -> "2.1", "2.6497" stays) for display and the create amount.
    grams: grams.toFixed(),
    orderValueToman: orderValue.toFixed(0),
    feeToman: fee.toFixed(0),
    insuranceToman: insurance.toFixed(0),
    totalToman: total.toFixed(0),
  };
}

/** Persian labels for tradable base currencies — fallback before market data loads. */
export const CURRENCY_FA: Record<string, string> = {
  GOLD18: "طلا",
  GOLD24: "طلای ۲۴ عیار",
  SILVER999: "نقره",
  SILVER925: "نقره ۹۲۵",
};

export function currencyLabel(code: string, fallback = ""): string {
  return CURRENCY_FA[code] ?? (fallback || code);
}
