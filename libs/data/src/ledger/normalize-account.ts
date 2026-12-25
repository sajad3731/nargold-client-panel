import { decimalize, rialToIrt, type Irt } from "@nargold/utils";

import { isRialCurrency, remapIrrCurrencyToIrt } from "../_common/remap-irr-currency";
import type { AccountAllocationItemOutputDTOV1 } from "../generated/model/accountAllocationItemOutputDTOV1";
import type { AccountWithValuationOutputDTOV1 } from "../generated/model/accountWithValuationOutputDTOV1";

export interface AccountWithValuationNormalized extends Omit<
  AccountWithValuationOutputDTOV1,
  "value_in_irr" | "available" | "blocked"
> {
  value_in_irt: Irt;
  available: string;
  blocked: string;
}

export interface AccountAllocationItemNormalized extends Omit<
  AccountAllocationItemOutputDTOV1,
  "value_in_irr" | "available" | "blocked"
> {
  value_in_irt: Irt;
  available: string;
  blocked: string;
}

export function normalizeAccountWithValuation(
  account: AccountWithValuationOutputDTOV1,
): AccountWithValuationNormalized {
  const rialBalance = isRialCurrency(account.currency.code);
  return {
    ...account,
    currency: remapIrrCurrencyToIrt(account.currency),
    available: rialBalance ? rialToIrt(account.available) : decimalize(account.available).toFixed(),
    blocked: rialBalance ? rialToIrt(account.blocked) : decimalize(account.blocked).toFixed(),
    value_in_irt: rialToIrt(account.value_in_irr),
  };
}

export function normalizeAccountAllocationItem(
  item: AccountAllocationItemOutputDTOV1,
): AccountAllocationItemNormalized {
  const rialBalance = isRialCurrency(item.currency.code);
  return {
    ...item,
    currency: remapIrrCurrencyToIrt(item.currency),
    available: rialBalance ? rialToIrt(item.available) : decimalize(item.available).toFixed(),
    blocked: rialBalance ? rialToIrt(item.blocked) : decimalize(item.blocked).toFixed(),
    value_in_irt: rialToIrt(item.value_in_irr),
  };
}
