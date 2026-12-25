import { useMemo } from "react";
import { useQuery, type QueryKey, type UseQueryResult } from "@tanstack/react-query";

import {
  normalizeDeliverySearchLinesResponse,
  type DeliverySearchLinesResponseSuccessNormalized,
} from "../delivery/normalize-search-lines";
import {
  normalizeDeliverySearchOrdersResponse,
  type DeliverySearchOrdersResponseSuccessNormalized,
} from "../delivery/normalize-search-orders";
import {
  normalizeDeliverySearchProductsResponse,
  type DeliverySearchProductsResponseSuccessNormalized,
} from "../delivery/normalize-search-products";
import {
  normalizeFiatDepositDetailResponse,
  normalizeFiatSearchDepositsResponse,
  type FiatGetDepositDetailResponseNormalized,
  type FiatSearchFiatDepositsResponseNormalized,
} from "../fiat/normalize-deposit";
import {
  normalizeUserLimitationsResponse,
  type FiatGetUserLimitationsResponseNormalized,
} from "../fiat/normalize-limitations";
import {
  normalizeFiatSearchWithdrawsResponse,
  normalizeFiatWithdrawDetailResponse,
  type FiatGetWithdrawDetailResponseNormalized,
  type FiatSearchFiatWithdrawsResponseNormalized,
} from "../fiat/normalize-withdraw";
import {
  getApiRouterTypeFIATGetFiatDepositDetailQueryOptions,
  getApiRouterTypeFIATGetFiatWithdrawDetailQueryOptions,
  getApiRouterTypeFIATGetKycLimitationConfigsPublicQueryOptions,
  getApiRouterTypeFIATGetUserLimitationsQueryOptions,
  getApiRouterTypeFIATSearchFiatDepositsQueryOptions,
  getApiRouterTypeFIATSearchFiatWithdrawsQueryOptions,
  getApiRouterTypeMARKETINGGetCampaignBonusQueryOptions,
  getApiRouterTypeMARKETINGGetCampaignQueryOptions,
  getApiRouterTypeMARKETINGSearchCampaignBonusQueryOptions,
  getApiRouterTypeMARKETINGSearchCampaignsQueryOptions,
  getApiRouterTypeREPORTGetCurrentReferralLevelQueryOptions,
  getApiRouterTypeREPORTGetInternalDepositDetailQueryOptions,
  getApiRouterTypeREPORTGetRefereeDetailQueryOptions,
  getApiRouterTypeREPORTGetReferralBonusDetailQueryOptions,
  getApiRouterTypeREPORTGetReferralCodeDetailQueryOptions,
  getApiRouterTypeREPORTGetReferralTotalBonusQueryOptions,
  getApiRouterTypeREPORTSearchInternalDepositsQueryOptions,
  getApiRouterTypeREPORTSearchRefereesQueryOptions,
  getApiRouterTypeREPORTSearchReferralBonusesQueryOptions,
  getDeliverySearchLinesQueryOptions,
  getDeliverySearchOrdersQueryOptions,
  getDeliverySearchProductsQueryOptions,
  getLedgerGetAllocationQueryOptions,
  getLedgerGetPortfolioHistoryQueryOptions,
  getLedgerGetUserBalanceQueryOptions,
  getLedgerListUserAccountsQueryOptions,
  getOtcGetLimitOrderParamsQueryOptions,
  getOtcGetQuoteQueryOptions,
  getOtcGetTradeQueryOptions,
  getOtcGetValidatedOtcDiscountQueryOptions,
  getOtcListQuotesForBaseQueryOptions,
  getOtcSearchTradesQueryOptions,
  getPricesGetBulkCurrencyPricesQueryOptions,
  getPricesGetCurrencySparklineQueryOptions,
  getPricesGetMarketStatsQueryKey,
  getPricesGetMarketStatsQueryOptions,
  usePricesGetMarketStats,
  type ApiRouterTypeFIATGetFiatDepositDetailQueryError,
  type ApiRouterTypeFIATGetFiatWithdrawDetailQueryError,
  type ApiRouterTypeFIATGetKycLimitationConfigsPublicQueryError,
  type ApiRouterTypeFIATGetUserLimitationsQueryError,
  type ApiRouterTypeFIATSearchFiatDepositsQueryError,
  type ApiRouterTypeFIATSearchFiatWithdrawsQueryError,
  type ApiRouterTypeMARKETINGGetCampaignBonusQueryError,
  type ApiRouterTypeMARKETINGGetCampaignQueryError,
  type ApiRouterTypeMARKETINGSearchCampaignBonusQueryError,
  type ApiRouterTypeMARKETINGSearchCampaignsQueryError,
  type ApiRouterTypeREPORTGetCurrentReferralLevelQueryError,
  type ApiRouterTypeREPORTGetInternalDepositDetailQueryError,
  type ApiRouterTypeREPORTGetRefereeDetailQueryError,
  type ApiRouterTypeREPORTGetReferralBonusDetailQueryError,
  type ApiRouterTypeREPORTGetReferralCodeDetailQueryError,
  type ApiRouterTypeREPORTGetReferralTotalBonusQueryError,
  type ApiRouterTypeREPORTSearchInternalDepositsQueryError,
  type ApiRouterTypeREPORTSearchRefereesQueryError,
  type ApiRouterTypeREPORTSearchReferralBonusesQueryError,
  type DeliverySearchLinesQueryError,
  type DeliverySearchOrdersQueryError,
  type DeliverySearchProductsQueryError,
  type LedgerGetAllocationQueryError,
  type LedgerGetPortfolioHistoryQueryError,
  type LedgerGetUserBalanceQueryError,
  type LedgerListUserAccountsQueryError,
  type OtcGetLimitOrderParamsQueryError,
  type OtcGetQuoteQueryError,
  type OtcGetTradeQueryError,
  type OtcGetValidatedOtcDiscountQueryError,
  type OtcListQuotesForBaseQueryError,
  type OtcSearchTradesQueryError,
  type PricesGetBulkCurrencyPricesQueryError,
  type PricesGetCurrencySparklineQueryError,
  type PricesGetMarketStatsQueryError,
} from "../generated/api";
import type {
  ApiRouterTypeMARKETINGSearchCampaignBonusParams,
  ApiRouterTypeMARKETINGSearchCampaignsParams,
  ApiRouterTypeREPORTGetInternalDepositDetailParams,
  ApiRouterTypeREPORTSearchInternalDepositsParams,
  ApiRouterTypeREPORTSearchRefereesParams,
  ApiRouterTypeREPORTSearchReferralBonusesParams,
  DeliverySearchLinesParams,
  DeliverySearchOrdersParams,
  DeliverySearchProductsParams,
} from "../generated/model";
import type { AccountType } from "../generated/model/accountType";
import type { ApiRouterTypeFIATSearchFiatDepositsParams } from "../generated/model/apiRouterTypeFIATSearchFiatDepositsParams";
import type { ApiRouterTypeFIATSearchFiatWithdrawsParams } from "../generated/model/apiRouterTypeFIATSearchFiatWithdrawsParams";
import type { CurrencyType } from "../generated/model/currencyType";
import type { LedgerGetAllocationParams } from "../generated/model/ledgerGetAllocationParams";
import type { LedgerGetPortfolioHistoryParams } from "../generated/model/ledgerGetPortfolioHistoryParams";
import type { LedgerListUserAccountsParams } from "../generated/model/ledgerListUserAccountsParams";
import type { OtcGetLimitOrderParamsParams } from "../generated/model/otcGetLimitOrderParamsParams";
import type { OtcGetQuoteParams } from "../generated/model/otcGetQuoteParams";
import type { OtcSearchTradesParams } from "../generated/model/otcSearchTradesParams";
import type { PricesGetBulkCurrencyPricesParams } from "../generated/model/pricesGetBulkCurrencyPricesParams";
import type { PricesGetCurrencySparklineParams } from "../generated/model/pricesGetCurrencySparklineParams";
import type { PricesGetMarketStatsParams } from "../generated/model/pricesGetMarketStatsParams";
import type { TradeSideType } from "../generated/model/tradeSideType";
import {
  normalizeKycPublicLimitationsResponse,
  type KycPublicLimitationsResponseNormalized,
} from "../kyc/normalize-public-limitations";
import {
  mergeAccountsWithMarkets,
  selectOtcMarketsByCode,
} from "../ledger/merge-accounts-with-markets";
import {
  normalizeGetAllocationResponse,
  type LedgerGetAllocationResponseNormalized,
} from "../ledger/normalize-allocation";
import {
  normalizeGetUserBalanceResponse,
  type LedgerGetUserBalanceResponseNormalized,
} from "../ledger/normalize-balance";
import {
  normalizeGetPortfolioHistoryResponse,
  type LedgerGetPortfolioHistoryResponseNormalized,
} from "../ledger/normalize-portfolio-history";
import {
  normalizeListUserAccountsResponse,
  type LedgerListUserAccountsResponseNormalized,
} from "../ledger/normalize-user-accounts";
import {
  normalizeApiRouterTypeMARKETINGGetCampaignResponse,
  normalizeApiRouterTypeMARKETINGSearchCampaignsResponse,
  type ApiRouterTypeMARKETINGGetCampaignResponseNormalized,
  type ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized,
} from "../marketing/normalize-campaign";
import {
  normalizeApiRouterTypeMARKETINGGetCampaignBonusResponse,
  normalizeApiRouterTypeMARKETINGSearchCampaignBonusResponse,
  type ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized,
  type ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized,
} from "../marketing/normalize-campaign-bonus";
import {
  normalizeOtcGetValidatedOtcDiscountResponse,
  type OtcGetValidatedOtcDiscountResponseNormalized,
} from "../otc/normalize-discount";
import {
  normalizeOtcGetLimitOrderParamsResponse,
  type OtcGetLimitOrderParamsResponseNormalized,
} from "../otc/normalize-limit-order-params";
import {
  normalizeOtcGetQuoteResponse,
  type OtcGetQuoteResponseNormalized,
} from "../otc/normalize-quote";
import {
  normalizeOtcListQuotesForBaseResponse,
  type OtcListQuotesForBaseResponseNormalized,
} from "../otc/normalize-quotes-for-base";
import {
  normalizeOtcGetTradeResponse,
  normalizeOtcSearchTradesResponse,
  type OtcGetTradeResponseNormalized,
  type OtcSearchTradesResponseNormalized,
} from "../otc/normalize-trade";
import {
  normalizeBulkCurrencyPricesResponse,
  type PricesGetBulkCurrencyPricesResponseNormalized,
} from "../prices/normalize-currency-prices";
import {
  normalizeCurrencySparklineResponse,
  type PricesGetCurrencySparklineResponseNormalized,
} from "../prices/normalize-currency-sparkline";
import {
  normalizeMarketStatsResponse,
  type PricesGetMarketStatsResponseNormalized,
} from "../prices/normalize-market-stats";
import {
  normalizeReportGetRefereeDetailResponse,
  type ReportGetRefereeDetailResponseNormalized,
} from "../referral/normalize-referee-detail";
import {
  normalizeReportSearchRefereesResponse,
  type ReportSearchRefereesResponseNormalized,
} from "../referral/normalize-referees";
import {
  normalizeReportGetReferralBonusDetailResponse,
  normalizeReportSearchReferralBonusesResponse,
  type ReportGetReferralBonusDetailResponseNormalized,
  type ReportSearchReferralBonusesResponseNormalized,
} from "../referral/normalize-referral-bonus";
import {
  normalizeReportGetReferralCodeDetailResponse,
  type ReportGetReferralCodeDetailResponseNormalized,
} from "../referral/normalize-referral-code-detail";
import {
  normalizeReportGetCurrentReferralLevelResponse,
  type ReportGetCurrentReferralLevelResponseNormalized,
} from "../referral/normalize-referral-level";
import {
  normalizeReportGetReferralTotalBonusResponse,
  type ReportGetReferralTotalBonusResponseNormalized,
} from "../referral/normalize-referral-total-bonus";
import {
  normalizeInternalDepositDetailResponseResponse,
  type ApiRouterTypeREPORTGetInternalDepositDetailResponseNormalized,
} from "../report/normalize-internal-deposit";
import {
  normalizeApiRouterTypeREPORTSearchInternalDepositsResponse,
  type ApiRouterTypeREPORTSearchInternalDepositsResponseNormalized,
} from "../report/normalize-internal-deposits";

type WithQueryKey<TData, TError> = UseQueryResult<TData, TError> & {
  queryKey: QueryKey;
};

function useNormalizedQuery<TData, TError>(queryOptions: {
  queryKey: QueryKey;
}): WithQueryKey<TData, TError> {
  const query = useQuery(queryOptions as never) as WithQueryKey<TData, TError>;
  // eslint-disable-next-line react-hooks/immutability -- same contract as orval's generated hooks: queryKey is attached to the tracked result (spreading it would subscribe to every field)
  query.queryKey = queryOptions.queryKey;
  return query;
}

/* ----------------------------- FIAT ----------------------------- */

export function useApiRouterTypeFIATGetFiatDepositDetailNormalized(
  userUuid: string,
  fiatDepositUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeFIATGetFiatDepositDetailQueryOptions<FiatGetDepositDetailResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeFIATGetFiatDepositDetailQueryOptions<FiatGetDepositDetailResponseNormalized>(
      userUuid,
      fiatDepositUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeFiatDepositDetailResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeFIATGetFiatDepositDetailQueryOptions<FiatGetDepositDetailResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    FiatGetDepositDetailResponseNormalized,
    ApiRouterTypeFIATGetFiatDepositDetailQueryError
  >(queryOptions);
}

export function useApiRouterTypeFIATGetFiatWithdrawDetailNormalized(
  userUuid: string,
  fiatWithdrawUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeFIATGetFiatWithdrawDetailQueryOptions<FiatGetWithdrawDetailResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeFIATGetFiatWithdrawDetailQueryOptions<FiatGetWithdrawDetailResponseNormalized>(
      userUuid,
      fiatWithdrawUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeFiatWithdrawDetailResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeFIATGetFiatWithdrawDetailQueryOptions<FiatGetWithdrawDetailResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    FiatGetWithdrawDetailResponseNormalized,
    ApiRouterTypeFIATGetFiatWithdrawDetailQueryError
  >(queryOptions);
}

export function useApiRouterTypeFIATSearchFiatDepositsNormalized(
  userUuid: string,
  params?: ApiRouterTypeFIATSearchFiatDepositsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeFIATSearchFiatDepositsQueryOptions<FiatSearchFiatDepositsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeFIATSearchFiatDepositsQueryOptions<FiatSearchFiatDepositsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeFiatSearchDepositsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeFIATSearchFiatDepositsQueryOptions<FiatSearchFiatDepositsResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    FiatSearchFiatDepositsResponseNormalized,
    ApiRouterTypeFIATSearchFiatDepositsQueryError
  >(queryOptions);
}

export function useApiRouterTypeFIATSearchFiatWithdrawsNormalized(
  userUuid: string,
  params?: ApiRouterTypeFIATSearchFiatWithdrawsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeFIATSearchFiatWithdrawsQueryOptions<FiatSearchFiatWithdrawsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeFIATSearchFiatWithdrawsQueryOptions<FiatSearchFiatWithdrawsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeFiatSearchWithdrawsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeFIATSearchFiatWithdrawsQueryOptions<FiatSearchFiatWithdrawsResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    FiatSearchFiatWithdrawsResponseNormalized,
    ApiRouterTypeFIATSearchFiatWithdrawsQueryError
  >(queryOptions);
}

export function useApiRouterTypeFIATGetUserLimitationsNormalized(
  userUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeFIATGetUserLimitationsQueryOptions<FiatGetUserLimitationsResponseNormalized>
        >[1]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeFIATGetUserLimitationsQueryOptions<FiatGetUserLimitationsResponseNormalized>(
      userUuid,
      {
        ...options,
        query: { ...options?.query, select: normalizeUserLimitationsResponse },
      } as Parameters<
        typeof getApiRouterTypeFIATGetUserLimitationsQueryOptions<FiatGetUserLimitationsResponseNormalized>
      >[1],
    );
  return useNormalizedQuery<
    FiatGetUserLimitationsResponseNormalized,
    ApiRouterTypeFIATGetUserLimitationsQueryError
  >(queryOptions);
}

export function useApiRouterTypeFIATGetKycLimitationConfigsPublicNormalized(options?: {
  query?: Omit<
    NonNullable<
      Parameters<
        typeof getApiRouterTypeFIATGetKycLimitationConfigsPublicQueryOptions<KycPublicLimitationsResponseNormalized>
      >[0]
    >["query"],
    "select"
  >;
  request?: RequestInit;
}) {
  const queryOptions =
    getApiRouterTypeFIATGetKycLimitationConfigsPublicQueryOptions<KycPublicLimitationsResponseNormalized>(
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeKycPublicLimitationsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeFIATGetKycLimitationConfigsPublicQueryOptions<KycPublicLimitationsResponseNormalized>
      >[0],
    );
  return useNormalizedQuery<
    KycPublicLimitationsResponseNormalized,
    ApiRouterTypeFIATGetKycLimitationConfigsPublicQueryError
  >(queryOptions);
}

/* ----------------------------- LEDGER ----------------------------- */

export function useLedgerListUserAccountsNormalized(
  userUuid: string,
  params?: LedgerListUserAccountsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getLedgerListUserAccountsQueryOptions<LedgerListUserAccountsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getLedgerListUserAccountsQueryOptions<LedgerListUserAccountsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: { ...options?.query, select: normalizeListUserAccountsResponse },
      } as Parameters<
        typeof getLedgerListUserAccountsQueryOptions<LedgerListUserAccountsResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    LedgerListUserAccountsResponseNormalized,
    LedgerListUserAccountsQueryError
  >(queryOptions);
}

export function useLedgerGetAllocationNormalized(
  userUuid: string,
  params?: LedgerGetAllocationParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getLedgerGetAllocationQueryOptions<LedgerGetAllocationResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions = getLedgerGetAllocationQueryOptions<LedgerGetAllocationResponseNormalized>(
    userUuid,
    params,
    {
      ...options,
      query: { ...options?.query, select: normalizeGetAllocationResponse },
    } as Parameters<
      typeof getLedgerGetAllocationQueryOptions<LedgerGetAllocationResponseNormalized>
    >[2],
  );
  return useNormalizedQuery<LedgerGetAllocationResponseNormalized, LedgerGetAllocationQueryError>(
    queryOptions,
  );
}

export function useLedgerGetPortfolioHistoryNormalized(
  userUuid: string,
  params?: LedgerGetPortfolioHistoryParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getLedgerGetPortfolioHistoryQueryOptions<LedgerGetPortfolioHistoryResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getLedgerGetPortfolioHistoryQueryOptions<LedgerGetPortfolioHistoryResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeGetPortfolioHistoryResponse,
        },
      } as Parameters<
        typeof getLedgerGetPortfolioHistoryQueryOptions<LedgerGetPortfolioHistoryResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    LedgerGetPortfolioHistoryResponseNormalized,
    LedgerGetPortfolioHistoryQueryError
  >(queryOptions);
}

export function useLedgerGetUserBalanceNormalized(
  userUuid: string,
  currencyType: CurrencyType,
  accountType: AccountType,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getLedgerGetUserBalanceQueryOptions<LedgerGetUserBalanceResponseNormalized>
        >[3]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions = getLedgerGetUserBalanceQueryOptions<LedgerGetUserBalanceResponseNormalized>(
    userUuid,
    currencyType,
    accountType,
    {
      ...options,
      query: { ...options?.query, select: normalizeGetUserBalanceResponse },
    } as Parameters<
      typeof getLedgerGetUserBalanceQueryOptions<LedgerGetUserBalanceResponseNormalized>
    >[3],
  );
  return useNormalizedQuery<LedgerGetUserBalanceResponseNormalized, LedgerGetUserBalanceQueryError>(
    queryOptions,
  );
}

/* ----------------------------- PRICES ----------------------------- */

export function usePricesGetMarketStatsNormalized(
  params?: PricesGetMarketStatsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getPricesGetMarketStatsQueryOptions<PricesGetMarketStatsResponseNormalized>
        >[1]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions = getPricesGetMarketStatsQueryOptions<PricesGetMarketStatsResponseNormalized>(
    params,
    {
      ...options,
      query: { ...options?.query, select: normalizeMarketStatsResponse },
    } as Parameters<
      typeof getPricesGetMarketStatsQueryOptions<PricesGetMarketStatsResponseNormalized>
    >[1],
  );
  return useNormalizedQuery<PricesGetMarketStatsResponseNormalized, PricesGetMarketStatsQueryError>(
    queryOptions,
  );
}

export function usePricesGetBulkCurrencyPricesNormalized(
  params?: PricesGetBulkCurrencyPricesParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getPricesGetBulkCurrencyPricesQueryOptions<PricesGetBulkCurrencyPricesResponseNormalized>
        >[1]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getPricesGetBulkCurrencyPricesQueryOptions<PricesGetBulkCurrencyPricesResponseNormalized>(
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeBulkCurrencyPricesResponse,
        },
      } as Parameters<
        typeof getPricesGetBulkCurrencyPricesQueryOptions<PricesGetBulkCurrencyPricesResponseNormalized>
      >[1],
    );
  return useNormalizedQuery<
    PricesGetBulkCurrencyPricesResponseNormalized,
    PricesGetBulkCurrencyPricesQueryError
  >(queryOptions);
}

export function usePricesGetCurrencySparklineNormalized(
  currencyType: CurrencyType,
  params?: PricesGetCurrencySparklineParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getPricesGetCurrencySparklineQueryOptions<PricesGetCurrencySparklineResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getPricesGetCurrencySparklineQueryOptions<PricesGetCurrencySparklineResponseNormalized>(
      currencyType,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeCurrencySparklineResponse,
        },
      } as Parameters<
        typeof getPricesGetCurrencySparklineQueryOptions<PricesGetCurrencySparklineResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    PricesGetCurrencySparklineResponseNormalized,
    PricesGetCurrencySparklineQueryError
  >(queryOptions);
}

/* ----------------------------- OTC ----------------------------- */

export function useOtcGetQuoteNormalized(
  userUuid: string,
  baseCurrencyType: CurrencyType,
  quoteCurrencyType: CurrencyType,
  params: OtcGetQuoteParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<typeof getOtcGetQuoteQueryOptions<OtcGetQuoteResponseNormalized>>[4]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions = getOtcGetQuoteQueryOptions<OtcGetQuoteResponseNormalized>(
    userUuid,
    baseCurrencyType,
    quoteCurrencyType,
    params,
    {
      ...options,
      query: { ...options?.query, select: normalizeOtcGetQuoteResponse },
    } as Parameters<typeof getOtcGetQuoteQueryOptions<OtcGetQuoteResponseNormalized>>[4],
  );
  return useNormalizedQuery<OtcGetQuoteResponseNormalized, OtcGetQuoteQueryError>(queryOptions);
}

/**
 * Limit-order form data for one market side. An IRR market's prices, order
 * values and fee floor come back in Toman (see `normalizeLimitOrderParams`).
 */
export function useOtcGetLimitOrderParamsNormalized(
  userUuid: string,
  baseCurrencyType: CurrencyType,
  quoteCurrencyType: CurrencyType,
  params: OtcGetLimitOrderParamsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getOtcGetLimitOrderParamsQueryOptions<OtcGetLimitOrderParamsResponseNormalized>
        >[4]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getOtcGetLimitOrderParamsQueryOptions<OtcGetLimitOrderParamsResponseNormalized>(
      userUuid,
      baseCurrencyType,
      quoteCurrencyType,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: (response) =>
            normalizeOtcGetLimitOrderParamsResponse(response, quoteCurrencyType),
        },
      } as Parameters<
        typeof getOtcGetLimitOrderParamsQueryOptions<OtcGetLimitOrderParamsResponseNormalized>
      >[4],
    );
  return useNormalizedQuery<
    OtcGetLimitOrderParamsResponseNormalized,
    OtcGetLimitOrderParamsQueryError
  >(queryOptions);
}

export function useOtcListQuotesForBaseNormalized(
  userUuid: string,
  baseCurrencyType: CurrencyType,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getOtcListQuotesForBaseQueryOptions<OtcListQuotesForBaseResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions = getOtcListQuotesForBaseQueryOptions<OtcListQuotesForBaseResponseNormalized>(
    userUuid,
    baseCurrencyType,
    {
      ...options,
      query: {
        ...options?.query,
        select: normalizeOtcListQuotesForBaseResponse,
      },
    } as Parameters<
      typeof getOtcListQuotesForBaseQueryOptions<OtcListQuotesForBaseResponseNormalized>
    >[2],
  );
  return useNormalizedQuery<OtcListQuotesForBaseResponseNormalized, OtcListQuotesForBaseQueryError>(
    queryOptions,
  );
}

export function useOtcSearchTradesNormalized(
  userUuid: string,
  params?: OtcSearchTradesParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<typeof getOtcSearchTradesQueryOptions<OtcSearchTradesResponseNormalized>>[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions = getOtcSearchTradesQueryOptions<OtcSearchTradesResponseNormalized>(
    userUuid,
    params,
    {
      ...options,
      query: { ...options?.query, select: normalizeOtcSearchTradesResponse },
    } as Parameters<typeof getOtcSearchTradesQueryOptions<OtcSearchTradesResponseNormalized>>[2],
  );
  return useNormalizedQuery<OtcSearchTradesResponseNormalized, OtcSearchTradesQueryError>(
    queryOptions,
  );
}

export function useOtcGetTradeNormalized(
  userUuid: string,
  tradeUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<typeof getOtcGetTradeQueryOptions<OtcGetTradeResponseNormalized>>[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions = getOtcGetTradeQueryOptions<OtcGetTradeResponseNormalized>(
    userUuid,
    tradeUuid,
    {
      ...options,
      query: { ...options?.query, select: normalizeOtcGetTradeResponse },
    } as Parameters<typeof getOtcGetTradeQueryOptions<OtcGetTradeResponseNormalized>>[2],
  );
  return useNormalizedQuery<OtcGetTradeResponseNormalized, OtcGetTradeQueryError>(queryOptions);
}

/**
 * Validate an OTC discount code against a market/side before it is attached to
 * a trade. `code` is a path segment, so pass `query.enabled: false` (or an empty
 * code) to hold the request until the user actually submits one.
 */
export function useOtcGetValidatedOtcDiscountNormalized(
  userUuid: string,
  baseCurrencyType: CurrencyType,
  quoteCurrencyType: CurrencyType,
  sideType: TradeSideType,
  code: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getOtcGetValidatedOtcDiscountQueryOptions<OtcGetValidatedOtcDiscountResponseNormalized>
        >[5]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getOtcGetValidatedOtcDiscountQueryOptions<OtcGetValidatedOtcDiscountResponseNormalized>(
      userUuid,
      baseCurrencyType,
      quoteCurrencyType,
      sideType,
      code,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeOtcGetValidatedOtcDiscountResponse(quoteCurrencyType),
        },
      } as Parameters<
        typeof getOtcGetValidatedOtcDiscountQueryOptions<OtcGetValidatedOtcDiscountResponseNormalized>
      >[5],
    );
  return useNormalizedQuery<
    OtcGetValidatedOtcDiscountResponseNormalized,
    OtcGetValidatedOtcDiscountQueryError
  >(queryOptions);
}

// ----------------------------delivery------------------------------------------

export function useDeliverySearchProductsNormalized(
  userUuid: string,
  categoryUuid: string,
  params?: DeliverySearchProductsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getDeliverySearchProductsQueryOptions<DeliverySearchProductsResponseSuccessNormalized>
        >[3]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getDeliverySearchProductsQueryOptions<DeliverySearchProductsResponseSuccessNormalized>(
      userUuid,
      categoryUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeDeliverySearchProductsResponse,
        },
      } as Parameters<
        typeof getDeliverySearchProductsQueryOptions<DeliverySearchProductsResponseSuccessNormalized>
      >[3],
    );

  return useNormalizedQuery<
    DeliverySearchProductsResponseSuccessNormalized,
    DeliverySearchProductsQueryError
  >(queryOptions);
}

export function useDeliverySearchLinesNormalized(
  userUuid: string,
  params?: DeliverySearchLinesParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getDeliverySearchLinesQueryOptions<DeliverySearchLinesResponseSuccessNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getDeliverySearchLinesQueryOptions<DeliverySearchLinesResponseSuccessNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeDeliverySearchLinesResponse,
        },
      } as Parameters<
        typeof getDeliverySearchLinesQueryOptions<DeliverySearchLinesResponseSuccessNormalized>
      >[2],
    );

  return useNormalizedQuery<
    DeliverySearchLinesResponseSuccessNormalized,
    DeliverySearchLinesQueryError
  >(queryOptions);
}

export function useDeliverySearchOrdersNormalized(
  userUuid: string,
  params?: DeliverySearchOrdersParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getDeliverySearchOrdersQueryOptions<DeliverySearchOrdersResponseSuccessNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getDeliverySearchOrdersQueryOptions<DeliverySearchOrdersResponseSuccessNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeDeliverySearchOrdersResponse,
        },
      } as Parameters<
        typeof getDeliverySearchOrdersQueryOptions<DeliverySearchOrdersResponseSuccessNormalized>
      >[2],
    );

  return useNormalizedQuery<
    DeliverySearchOrdersResponseSuccessNormalized,
    DeliverySearchOrdersQueryError
  >(queryOptions);
}

/* ---------------------------- referral ---------------------------- */

export function useApiRouterTypeREPORTGetCurrentReferralLevelNormalized(
  userUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeREPORTGetCurrentReferralLevelQueryOptions<ReportGetCurrentReferralLevelResponseNormalized>
        >[1]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeREPORTGetCurrentReferralLevelQueryOptions<ReportGetCurrentReferralLevelResponseNormalized>(
      userUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeReportGetCurrentReferralLevelResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeREPORTGetCurrentReferralLevelQueryOptions<ReportGetCurrentReferralLevelResponseNormalized>
      >[1],
    );
  return useNormalizedQuery<
    ReportGetCurrentReferralLevelResponseNormalized,
    ApiRouterTypeREPORTGetCurrentReferralLevelQueryError
  >(queryOptions);
}

/**
 * Lifetime referral bonus with `total_bonus` converted Rial → Toman.
 */
export function useApiRouterTypeREPORTGetReferralTotalBonusNormalized(
  userUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeREPORTGetReferralTotalBonusQueryOptions<ReportGetReferralTotalBonusResponseNormalized>
        >[1]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeREPORTGetReferralTotalBonusQueryOptions<ReportGetReferralTotalBonusResponseNormalized>(
      userUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeReportGetReferralTotalBonusResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeREPORTGetReferralTotalBonusQueryOptions<ReportGetReferralTotalBonusResponseNormalized>
      >[1],
    );
  return useNormalizedQuery<
    ReportGetReferralTotalBonusResponseNormalized,
    ApiRouterTypeREPORTGetReferralTotalBonusQueryError
  >(queryOptions);
}

export function useApiRouterTypeREPORTGetReferralCodeDetailNormalized(
  userUuid: string,
  referBonusConfigUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeREPORTGetReferralCodeDetailQueryOptions<ReportGetReferralCodeDetailResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeREPORTGetReferralCodeDetailQueryOptions<ReportGetReferralCodeDetailResponseNormalized>(
      userUuid,
      referBonusConfigUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeReportGetReferralCodeDetailResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeREPORTGetReferralCodeDetailQueryOptions<ReportGetReferralCodeDetailResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    ReportGetReferralCodeDetailResponseNormalized,
    ApiRouterTypeREPORTGetReferralCodeDetailQueryError
  >(queryOptions);
}

export function useApiRouterTypeREPORTGetRefereeDetailNormalized(
  userUuid: string,
  userReferralUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeREPORTGetRefereeDetailQueryOptions<ReportGetRefereeDetailResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeREPORTGetRefereeDetailQueryOptions<ReportGetRefereeDetailResponseNormalized>(
      userUuid,
      userReferralUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeReportGetRefereeDetailResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeREPORTGetRefereeDetailQueryOptions<ReportGetRefereeDetailResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    ReportGetRefereeDetailResponseNormalized,
    ApiRouterTypeREPORTGetRefereeDetailQueryError
  >(queryOptions);
}

export function useApiRouterTypeREPORTSearchReferralBonusesNormalized(
  userUuid: string,
  params?: ApiRouterTypeREPORTSearchReferralBonusesParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeREPORTSearchReferralBonusesQueryOptions<ReportSearchReferralBonusesResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeREPORTSearchReferralBonusesQueryOptions<ReportSearchReferralBonusesResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeReportSearchReferralBonusesResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeREPORTSearchReferralBonusesQueryOptions<ReportSearchReferralBonusesResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    ReportSearchReferralBonusesResponseNormalized,
    ApiRouterTypeREPORTSearchReferralBonusesQueryError
  >(queryOptions);
}

export function useApiRouterTypeREPORTGetReferralBonusDetailNormalized(
  userUuid: string,
  journalEntryItemUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeREPORTGetReferralBonusDetailQueryOptions<ReportGetReferralBonusDetailResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeREPORTGetReferralBonusDetailQueryOptions<ReportGetReferralBonusDetailResponseNormalized>(
      userUuid,
      journalEntryItemUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeReportGetReferralBonusDetailResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeREPORTGetReferralBonusDetailQueryOptions<ReportGetReferralBonusDetailResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    ReportGetReferralBonusDetailResponseNormalized,
    ApiRouterTypeREPORTGetReferralBonusDetailQueryError
  >(queryOptions);
}

/**
 * Referee list with `total_bonus` converted Rial → Toman.
 */
export function useApiRouterTypeREPORTSearchRefereesNormalized(
  userUuid: string,
  params?: ApiRouterTypeREPORTSearchRefereesParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeREPORTSearchRefereesQueryOptions<ReportSearchRefereesResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeREPORTSearchRefereesQueryOptions<ReportSearchRefereesResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeReportSearchRefereesResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeREPORTSearchRefereesQueryOptions<ReportSearchRefereesResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    ReportSearchRefereesResponseNormalized,
    ApiRouterTypeREPORTSearchRefereesQueryError
  >(queryOptions);
}

/* --------------------------- MARKETING --------------------------- */

/**
 * Campaign detail with `bonus_amount` converted Rial → Toman when the bonus is
 * paid in IRR, trailing zeros dropped otherwise.
 */
export function useApiRouterTypeMARKETINGGetCampaignNormalized(
  userUuid: string,
  campaignUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeMARKETINGGetCampaignQueryOptions<ApiRouterTypeMARKETINGGetCampaignResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeMARKETINGGetCampaignQueryOptions<ApiRouterTypeMARKETINGGetCampaignResponseNormalized>(
      userUuid,
      campaignUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeApiRouterTypeMARKETINGGetCampaignResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeMARKETINGGetCampaignQueryOptions<ApiRouterTypeMARKETINGGetCampaignResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    ApiRouterTypeMARKETINGGetCampaignResponseNormalized,
    ApiRouterTypeMARKETINGGetCampaignQueryError
  >(queryOptions);
}

/**
 * Campaigns list with each `bonus_amount` normalized like the detail: Rial →
 * Toman for IRR bonuses, trailing zeros dropped otherwise.
 */
export function useApiRouterTypeMARKETINGSearchCampaignsNormalized(
  userUuid: string,
  params?: ApiRouterTypeMARKETINGSearchCampaignsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeMARKETINGSearchCampaignsQueryOptions<ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeMARKETINGSearchCampaignsQueryOptions<ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeApiRouterTypeMARKETINGSearchCampaignsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeMARKETINGSearchCampaignsQueryOptions<ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized,
    ApiRouterTypeMARKETINGSearchCampaignsQueryError
  >(queryOptions);
}

/**
 * Campaign bonus payouts with `amount` and `value_in_irr` converted Rial → Toman.
 */
export function useApiRouterTypeMARKETINGSearchCampaignBonusNormalized(
  userUuid: string,
  params?: ApiRouterTypeMARKETINGSearchCampaignBonusParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeMARKETINGSearchCampaignBonusQueryOptions<ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeMARKETINGSearchCampaignBonusQueryOptions<ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeApiRouterTypeMARKETINGSearchCampaignBonusResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeMARKETINGSearchCampaignBonusQueryOptions<ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized,
    ApiRouterTypeMARKETINGSearchCampaignBonusQueryError
  >(queryOptions);
}

/**
 * A single campaign bonus payout, same conversions as the list.
 */
export function useApiRouterTypeMARKETINGGetCampaignBonusNormalized(
  userUuid: string,
  campaignPayoutUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeMARKETINGGetCampaignBonusQueryOptions<ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeMARKETINGGetCampaignBonusQueryOptions<ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized>(
      userUuid,
      campaignPayoutUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeApiRouterTypeMARKETINGGetCampaignBonusResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeMARKETINGGetCampaignBonusQueryOptions<ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized,
    ApiRouterTypeMARKETINGGetCampaignBonusQueryError
  >(queryOptions);
}

export function useLedgerListUserAccountsWithMarkets(
  userUuid: string,
  params?: LedgerListUserAccountsParams,
  options?: Parameters<typeof useLedgerListUserAccountsNormalized>[2],
) {
  const accountsQuery = useLedgerListUserAccountsNormalized(userUuid, params, options);

  const marketsQuery = usePricesGetMarketStats(undefined, {
    query: { select: selectOtcMarketsByCode, queryKey: getPricesGetMarketStatsQueryKey() },
  });

  const data = useMemo(
    () =>
      accountsQuery.data
        ? {
            ...accountsQuery.data,
            data: mergeAccountsWithMarkets(accountsQuery.data.data, marketsQuery.data),
          }
        : undefined,
    [accountsQuery.data, marketsQuery.data],
  );

  return { ...accountsQuery, data, marketsQuery };
}

export function useApiRouterTypeREPORTSearchInternalDepositsNormalized(
  userUuid: string,
  params?: ApiRouterTypeREPORTSearchInternalDepositsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeREPORTSearchInternalDepositsQueryOptions<ApiRouterTypeREPORTSearchInternalDepositsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeREPORTSearchInternalDepositsQueryOptions<ApiRouterTypeREPORTSearchInternalDepositsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeApiRouterTypeREPORTSearchInternalDepositsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeREPORTSearchInternalDepositsQueryOptions<ApiRouterTypeREPORTSearchInternalDepositsResponseNormalized>
      >[2],
    );
  return useNormalizedQuery<
    ApiRouterTypeREPORTSearchInternalDepositsResponseNormalized,
    ApiRouterTypeREPORTSearchInternalDepositsQueryError
  >(queryOptions);
}

export function useApiRouterTypeREPORTGetInternalDepositDetailNormalized(
  userUuid: string,
  referenceUuid: string,
  params: ApiRouterTypeREPORTGetInternalDepositDetailParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeREPORTGetInternalDepositDetailQueryOptions<ApiRouterTypeREPORTGetInternalDepositDetailResponseNormalized>
        >[3]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
) {
  const queryOptions =
    getApiRouterTypeREPORTGetInternalDepositDetailQueryOptions<ApiRouterTypeREPORTGetInternalDepositDetailResponseNormalized>(
      userUuid,
      referenceUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeInternalDepositDetailResponseResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeREPORTGetInternalDepositDetailQueryOptions<ApiRouterTypeREPORTGetInternalDepositDetailResponseNormalized>
      >[3],
    );
  return useNormalizedQuery<
    ApiRouterTypeREPORTGetInternalDepositDetailResponseNormalized,
    ApiRouterTypeREPORTGetInternalDepositDetailQueryError
  >(queryOptions);
}
