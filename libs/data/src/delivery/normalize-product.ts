// DeliverySearchProductsNormalized

import { decimalize, rialToIrt, type Irt } from "@nargold/utils";

import type { DeliveryProductOutputDTOV1 } from "../generated/model";

export interface DeliverySearchProductNormalized extends Omit<
  DeliveryProductOutputDTOV1,
  "live_price_irr" | "live_price_per_gram_irr"
> {
  live_price_irt: Irt;
  live_price_per_gram_irt: Irt;
}

export function normalizeDeliveryProducts(
  product: DeliveryProductOutputDTOV1,
): DeliverySearchProductNormalized {
  return {
    ...product,
    live_price_irt: rialToIrt(product.live_price_irr),
    live_price_per_gram_irt: rialToIrt(product.live_price_per_gram_irr),
    making_fee_percent: decimalize(product.making_fee_percent).toFixed(),
    nominal_weight_grams: decimalize(product.nominal_weight_grams).toFixed(),
    settlement_grams_per_unit: decimalize(product.settlement_grams_per_unit).toFixed(),
  };
}
