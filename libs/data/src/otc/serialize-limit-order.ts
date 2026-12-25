import { irtToRial, type Irt } from "@nargold/utils";

import type { CreateLimitOrderRestInputDTOV1 } from "../generated/model/createLimitOrderRestInputDTOV1";
import { OTCInputUnitType } from "../generated/model/oTCInputUnitType";

/**
 * Body of `POST /limit-orders` and `POST /limit-orders/preview` as the form
 * holds it: `limit_price` is Toman per gram, and `amount` is Toman when
 * `input_unit` is QUOTE (grams when BASE).
 */
export type CreateLimitOrderInputIrt = Omit<
  CreateLimitOrderRestInputDTOV1,
  "amount" | "limit_price"
> & {
  amount: string;
  limit_price: Irt | string;
};

/**
 * Toman → Rial for an IRR market: the limit price always, the amount only when
 * it is a quote amount. Grams and non-IRR quotes pass through untouched.
 */
export function serializeCreateLimitOrderBody(
  input: CreateLimitOrderInputIrt,
): CreateLimitOrderRestInputDTOV1 {
  const quoteIsRial = input.quote_currency_type === "IRR";
  const isQuoteAmount = input.input_unit === OTCInputUnitType.QUOTE;
  return {
    ...input,
    amount: quoteIsRial && isQuoteAmount ? irtToRial(input.amount) : input.amount,
    limit_price: quoteIsRial ? irtToRial(input.limit_price) : input.limit_price,
  };
}
