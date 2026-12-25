import { rialToIrt, type Irt } from "@nargold/utils";

import { isRialCurrency, remapIrrCurrencyToIrt } from "../_common/remap-irr-currency";
import type { otcPreviewTradeResponseSuccess } from "../generated/api";
import type { TradePreviewOutputDTOV1 } from "../generated/model/tradePreviewOutputDTOV1";
import { TradeSideType } from "../generated/model/tradeSideType";

/**
 * Preview payload plus `min_fee` / `fee_rate`, which the proforma returns but
 * the checked-in OpenAPI spec does not yet declare.
 */
type TradePreviewSource = TradePreviewOutputDTOV1 & {
  min_fee?: string;
  fee_rate?: string;
};

/**
 * A trade proforma (پیش فاکتور). Quote-currency money fields (`unit_price`,
 * `gross_value`, fees, discount, `total_payable`) are converted Rial → Toman.
 * `amount` is the base quantity (grams) and left untouched. `output_amount` is
 * side-dependent — base (grams) on BUY, quote (Toman) on SELL — so it is
 * converted only on SELL.
 */
export interface TradePreviewNormalized extends Omit<
  TradePreviewOutputDTOV1,
  | "unit_price"
  | "gross_value"
  | "fee_gross"
  | "discount_amount"
  | "fee_net"
  | "total_payable"
  | "insurance_amount"
  | "output_amount"
> {
  unit_price: Irt;
  gross_value: Irt;
  fee_gross: Irt;
  discount_amount: Irt;
  fee_net: Irt;
  total_payable: Irt | string;
  /** Insurance in Toman (buy only; 0 on sell). */
  insurance_amount: Irt;
  output_amount: string;
  /**
   * Floor on the quote-currency fee when the proforma states one, `null` when
   * it does not — the spec still declares no such field on the preview, so the
   * caller falls back to the quote's `min_fee`. It must stay nullable: a `"0"`
   * default here would win the `??` chain and silently erase the floor.
   */
  min_fee: Irt | null;
  /** Fraction (0.005 = 0.5%), already side-specific. */
  fee_rate: string;
}

export function normalizeTradePreview(preview: TradePreviewOutputDTOV1): TradePreviewNormalized {
  const src = preview as TradePreviewSource;
  const quoteIsRial = isRialCurrency(preview.quote_currency.code);
  const isBuy = preview.side === TradeSideType.BUY;
  const conv = (value: string): Irt => (quoteIsRial ? rialToIrt(value) : (value as Irt));

  return {
    ...preview,
    base_currency: remapIrrCurrencyToIrt(preview.base_currency),
    quote_currency: remapIrrCurrencyToIrt(preview.quote_currency),
    unit_price: conv(preview.unit_price),
    gross_value: conv(preview.gross_value),
    fee_gross: conv(preview.fee_gross),
    discount_amount: conv(preview.discount_amount),
    fee_net: conv(preview.fee_net),
    total_payable: isBuy ? conv(preview.total_payable) : preview.total_payable,
    insurance_amount: conv(preview.insurance_amount),
    // BUY output is base (grams, untouched); SELL output is quote (Toman).
    output_amount: isBuy ? preview.output_amount : conv(preview.output_amount),
    min_fee: src.min_fee == null ? null : conv(src.min_fee),
    fee_rate: src.fee_rate ?? "0",
  };
}

export interface OtcPreviewTradeResponseNormalized extends Omit<
  otcPreviewTradeResponseSuccess,
  "data"
> {
  data: TradePreviewNormalized;
}

export function normalizeOtcPreviewTradeResponse(
  response: otcPreviewTradeResponseSuccess,
): OtcPreviewTradeResponseNormalized {
  return { ...response, data: normalizeTradePreview(response.data) };
}
