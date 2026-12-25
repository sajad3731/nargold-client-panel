import { decimalize, getTickSizeDecimals, rialToIrt } from "@nargold/utils";

import { isRialCurrency, remapIrrCurrencyToIrt } from "../_common/remap-irr-currency";
import type { ledgerGetUserBalanceResponseSuccess } from "../generated/api";
import type { GetAccountBalanceOutputDTOV1 } from "../generated/model/getAccountBalanceOutputDTOV1";

export type GetAccountBalanceNormalized = GetAccountBalanceOutputDTOV1;

export interface LedgerGetUserBalanceResponseNormalized extends Omit<
  ledgerGetUserBalanceResponseSuccess,
  "data"
> {
  data: GetAccountBalanceNormalized;
}

export function normalizeGetAccountBalance(
  balance: GetAccountBalanceOutputDTOV1,
): GetAccountBalanceNormalized {
  const rial = isRialCurrency(balance.currency.code);
  const currency = rial ? remapIrrCurrencyToIrt(balance.currency) : balance.currency;
  // Floor each amount to the currency tick size, then drop trailing zeros:
  // "2.649780800000000000" -> "2.6497", "2.1000" -> "2.1". decimalize rounds
  // down by default, so we never display more than the account actually holds.
  const dp = getTickSizeDecimals(currency.precision);
  const toTick = (value: string): string =>
    decimalize(rial ? rialToIrt(value) : value)
      .toDP(dp)
      .toFixed();
  return {
    ...balance,
    currency,
    available: toTick(balance.available),
    blocked: toTick(balance.blocked),
  };
}

export function normalizeGetUserBalanceResponse(
  response: ledgerGetUserBalanceResponseSuccess,
): LedgerGetUserBalanceResponseNormalized {
  return {
    ...response,
    data: normalizeGetAccountBalance(response.data),
  };
}
