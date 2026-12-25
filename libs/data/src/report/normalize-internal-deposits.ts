import { decimalize, rialToIrt, type Irt } from "@nargold/utils";

import { isRialCurrency, remapIrrCurrencyToIrt } from "../_common/remap-irr-currency";
import type { apiRouterTypeREPORTSearchInternalDepositsResponseSuccess } from "../generated/api";
import type {
  CurrencyType,
  SearchReportInternalDepositItemOutputDTOV1,
  SearchReportInternalDepositsOutputDTOV1,
} from "../generated/model";

export interface SearchReportInternalDepositItemNormalized extends Omit<
  SearchReportInternalDepositItemOutputDTOV1,
  "amount" | "currency_type"
> {
  amount: Irt | string;
  currency_type: CurrencyType | "IRT";
}

export interface SearchReportInternalDepositsNormalized extends Omit<
  SearchReportInternalDepositsOutputDTOV1,
  "items"
> {
  items: SearchReportInternalDepositItemNormalized[];
}

export interface ApiRouterTypeREPORTSearchInternalDepositsResponseNormalized extends Omit<
  apiRouterTypeREPORTSearchInternalDepositsResponseSuccess,
  "data"
> {
  data: SearchReportInternalDepositsNormalized;
}

export function normalizeInternalDeposit(
  deposit: SearchReportInternalDepositItemOutputDTOV1,
): SearchReportInternalDepositItemNormalized {
  const rial = isRialCurrency(deposit.currency_type_meta.code);

  return {
    ...deposit,
    currency_type: rial ? "IRT" : deposit.currency_type,
    currency_type_meta: rial
      ? remapIrrCurrencyToIrt(deposit.currency_type_meta)
      : deposit.currency_type_meta,
    amount: rial ? rialToIrt(deposit.amount) : decimalize(deposit.amount).toFixed(),
  };
}

export function normalizeSearchInternalDeposits(
  payload: SearchReportInternalDepositsOutputDTOV1,
): SearchReportInternalDepositsNormalized {
  return { ...payload, items: payload.items.map(normalizeInternalDeposit) };
}

export function normalizeApiRouterTypeREPORTSearchInternalDepositsResponse(
  response: apiRouterTypeREPORTSearchInternalDepositsResponseSuccess,
): ApiRouterTypeREPORTSearchInternalDepositsResponseNormalized {
  return { ...response, data: normalizeSearchInternalDeposits(response.data) };
}
