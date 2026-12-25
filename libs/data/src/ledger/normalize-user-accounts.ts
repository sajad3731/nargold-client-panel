import type { ledgerListUserAccountsResponseSuccess } from "../generated/api";
import type { ListUserAccountsOutputDTOV1 } from "../generated/model/listUserAccountsOutputDTOV1";
import {
  normalizeAccountWithValuation,
  type AccountWithValuationNormalized,
} from "./normalize-account";

export interface ListUserAccountsNormalized extends Omit<ListUserAccountsOutputDTOV1, "accounts"> {
  accounts: AccountWithValuationNormalized[];
}

export interface LedgerListUserAccountsResponseNormalized extends Omit<
  ledgerListUserAccountsResponseSuccess,
  "data"
> {
  data: ListUserAccountsNormalized;
}

export function normalizeListUserAccounts(
  payload: ListUserAccountsOutputDTOV1,
): ListUserAccountsNormalized {
  return {
    ...payload,
    accounts: payload.accounts.map(normalizeAccountWithValuation),
  };
}

export function normalizeListUserAccountsResponse(
  response: ledgerListUserAccountsResponseSuccess,
): LedgerListUserAccountsResponseNormalized {
  return {
    ...response,
    data: normalizeListUserAccounts(response.data),
  };
}
