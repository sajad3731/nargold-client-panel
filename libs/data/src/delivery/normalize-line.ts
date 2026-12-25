import { decimalize } from "@nargold/utils";

import type { DeliveryLineOutputDTOV1 } from "../generated/model";

export type DeliverySearchLineNormalized = DeliveryLineOutputDTOV1;

export function normalizeDeliverySearchLine(
  line: DeliveryLineOutputDTOV1,
): DeliverySearchLineNormalized {
  return {
    ...line,
    default_making_fee_percent: decimalize(line.default_making_fee_percent).toFixed(),
    min_purchase_grams: decimalize(line.min_purchase_grams).toFixed(),
    yield_percent: decimalize(line.yield_percent).toDP(2).toFixed(),
  };
}
