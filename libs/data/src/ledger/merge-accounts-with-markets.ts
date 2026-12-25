// merge-accounts-with-markets.ts
import type { pricesGetMarketStatsResponseSuccess } from "../generated/api";
import type { MarketStatsItemOutputDTOV1 } from "../generated/model/marketStatsItemOutputDTOV1";
import type { AccountWithValuationNormalized } from "./normalize-account";
import type { ListUserAccountsNormalized } from "./normalize-user-accounts";

export type OtcMarketAvailability = MarketStatsItemOutputDTOV1["otc_markets"];
export type OtcMarketsByCode = ReadonlyMap<string, OtcMarketAvailability>;

export interface AccountWithMarketNormalized extends AccountWithValuationNormalized {
  /** null = stats not loaded/failed, or no market stats for this currency */
  otc_markets: OtcMarketAvailability | null;
}

export interface ListUserAccountsWithMarketsNormalized extends Omit<
  ListUserAccountsNormalized,
  "accounts"
> {
  accounts: AccountWithMarketNormalized[];
}

export function mergeAccountsWithMarkets(
  data: ListUserAccountsNormalized,
  marketsByCode: OtcMarketsByCode | undefined,
): ListUserAccountsWithMarketsNormalized {
  return {
    ...data,
    accounts: data.accounts.map((account) => ({
      ...account,
      otc_markets: marketsByCode?.get(account.currency.code) ?? null,
    })),
  };
}

export function selectOtcMarketsByCode(
  response: pricesGetMarketStatsResponseSuccess,
): OtcMarketsByCode {
  return new Map(response.data.items.map((item) => [item.currency.code, item.otc_markets]));
}
