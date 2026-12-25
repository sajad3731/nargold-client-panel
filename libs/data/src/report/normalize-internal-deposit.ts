import { decimalize, rialToIrt, type Irt } from "@nargold/utils";

import { isRialCurrency, remapIrrCurrencyToIrt } from "../_common/remap-irr-currency";
import type { apiRouterTypeREPORTGetInternalDepositDetailResponseSuccess } from "../generated/api";
import type { CurrencyType, GetInternalDepositDetailOutputDTOV1 } from "../generated/model";

export interface GetInternalDepositDetailOutputDTOV1Normalized extends Omit<
  GetInternalDepositDetailOutputDTOV1,
  "amount" | "currency_type" | "value_in_irr"
> {
  amount: Irt | string;
  currency_type: CurrencyType | "IRT";
  value_in_irt: Irt;
}

export interface ApiRouterTypeREPORTGetInternalDepositDetailResponseNormalized extends Omit<
  apiRouterTypeREPORTGetInternalDepositDetailResponseSuccess,
  "data"
> {
  data: GetInternalDepositDetailOutputDTOV1Normalized;
}

export function normalizeInternalDepositDetail(
  deposit: GetInternalDepositDetailOutputDTOV1,
): GetInternalDepositDetailOutputDTOV1Normalized {
  const rial = isRialCurrency(deposit.currency_type_meta.code);
  return {
    ...deposit,
    currency_type: rial ? "IRT" : deposit.currency_type,
    currency_type_meta: rial
      ? remapIrrCurrencyToIrt(deposit.currency_type_meta)
      : deposit.currency_type_meta,
    amount: rial ? rialToIrt(deposit.amount) : decimalize(deposit.amount).toFixed(),
    value_in_irt: rialToIrt(deposit.value_in_irr),
  };
}

export function normalizeInternalDepositDetailResponseResponse(
  response: apiRouterTypeREPORTGetInternalDepositDetailResponseSuccess,
): ApiRouterTypeREPORTGetInternalDepositDetailResponseNormalized {
  return { ...response, data: normalizeInternalDepositDetail(response.data) };
}
