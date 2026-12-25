import { rialToIrt, type Irt } from "@nargold/utils";

import { isRialCurrency } from "../_common/remap-irr-currency";
import type { otcGetValidatedOtcDiscountResponseSuccess } from "../generated/api";
import type { OTCDiscountOutputDTOV1 } from "../generated/model/oTCDiscountOutputDTOV1";
import { OTCDiscountType } from "../generated/model/oTCDiscountType";

/**
 * A validated OTC discount code.
 *
 * `value` is denomination-dependent: on `PERCENTAGE` it is a unit ratio in
 * [0, 1] and is left untouched; on `FIXED` it is money in the market's quote
 * currency and is converted Rial → Toman like every other quote-side field.
 */
export interface OTCDiscountNormalized extends Omit<OTCDiscountOutputDTOV1, "value"> {
  value: Irt | string;
}

export function normalizeOTCDiscount(
  discount: OTCDiscountOutputDTOV1,
  quoteCurrencyCode: string,
): OTCDiscountNormalized {
  const isFixedMoney = discount.discount_type === OTCDiscountType.FIXED;
  return {
    ...discount,
    value:
      isFixedMoney && isRialCurrency(quoteCurrencyCode)
        ? rialToIrt(discount.value)
        : discount.value,
  };
}

export interface OtcGetValidatedOtcDiscountResponseNormalized extends Omit<
  otcGetValidatedOtcDiscountResponseSuccess,
  "data"
> {
  data: OTCDiscountNormalized;
}

/**
 * The quote currency is not carried in the payload — it is a path parameter —
 * so the normalizer is curried over it and the caller (the wrapper hook) binds
 * the same currency it requested.
 */
export function normalizeOtcGetValidatedOtcDiscountResponse(
  quoteCurrencyCode: string,
): (
  response: otcGetValidatedOtcDiscountResponseSuccess,
) => OtcGetValidatedOtcDiscountResponseNormalized {
  return (response) => ({
    ...response,
    data: normalizeOTCDiscount(response.data, quoteCurrencyCode),
  });
}
