/**
 * Data layer and types
 * - Generated API client and TanStack Query hooks (from OpenAPI via Orval)
 * - Normalizers (Rial → TMN on read) and serializers (TMN → Rial on write)
 * - Wrapper hooks that apply them via React Query `select` / `mutationFn`
 */

// Generated API: single file (hooks, fetchers, query keys) - no emoji in paths for Webpack/Next.js
export * from "./generated/api";
export * from "./generated/model";

export {
  customFetch,
  getBaseUrl,
  setAccessTokenGetter,
  setOnUnauthorized,
  type ErrorType,
} from "./custom-fetch";

// Unified API error envelope: shared types, guard, locale-aware message picker,
// and the display_type-keyed dispatcher. Not Orval-generated (see api-error.ts).
export {
  isApiError,
  getApiErrorDetail,
  getApiErrorStatus,
  getApiErrorMessage,
  resolveDisplayType,
  dispatchApiError,
  type ApiError,
  type ApiErrorDetail,
  type ApiErrorDisplayType,
  type ApiErrorLocale,
  type ApiErrorHandlers,
} from "./api-error";

// Ledger normalizers
export {
  normalizePortfolioStats,
  normalizePortfolioStatsResponse,
  type PortfolioStatsNormalized,
  type LedgerGetPortfolioStatsResponseNormalized,
} from "./ledger/normalize-portfolio-stats";
export {
  normalizeAccountWithValuation,
  normalizeAccountAllocationItem,
  type AccountWithValuationNormalized,
  type AccountAllocationItemNormalized,
} from "./ledger/normalize-account";
export {
  normalizeListUserAccounts,
  normalizeListUserAccountsResponse,
  type ListUserAccountsNormalized,
  type LedgerListUserAccountsResponseNormalized,
} from "./ledger/normalize-user-accounts";
export {
  normalizeGetAllocation,
  normalizeGetAllocationResponse,
  type GetAllocationNormalized,
  type LedgerGetAllocationResponseNormalized,
} from "./ledger/normalize-allocation";
export {
  normalizePortfolioHistoryDataPoint,
  normalizeGetPortfolioHistory,
  normalizeGetPortfolioHistoryResponse,
  type PortfolioHistoryDataPointNormalized,
  type GetPortfolioHistoryNormalized,
  type LedgerGetPortfolioHistoryResponseNormalized,
} from "./ledger/normalize-portfolio-history";

// Fiat normalizers + serializers
export {
  normalizeFiatDeposit,
  normalizeFiatDepositDetail,
  normalizeFiatDepositDetailResponse,
  normalizeFiatSearchDepositsResponse,
  type FiatDepositNormalized,
  type FiatDepositDetailNormalized,
  type PaginatedFiatDepositsNormalized,
  type FiatGetDepositDetailResponseNormalized,
  type FiatSearchFiatDepositsResponseNormalized,
} from "./fiat/normalize-deposit";
export {
  normalizeFiatWithdraw,
  normalizeFiatWithdrawDetail,
  normalizeFiatWithdrawDetailResponse,
  normalizeFiatSearchWithdrawsResponse,
  type FiatWithdrawNormalized,
  type FiatWithdrawDetailNormalized,
  type PaginatedFiatWithdrawsNormalized,
  type FiatGetWithdrawDetailResponseNormalized,
  type FiatSearchFiatWithdrawsResponseNormalized,
} from "./fiat/normalize-withdraw";
export {
  normalizeUserLimitations,
  normalizeUserLimitationsResponse,
  type UserLimitationsNormalized,
  type FiatGetUserLimitationsResponseNormalized,
} from "./fiat/normalize-limitations";
export {
  serializeCreateManualDepositBody,
  type CreateManualDepositInputIrt,
} from "./fiat/serialize-create-deposit";
export {
  serializeRequestInstantWithdrawBody,
  type RequestInstantWithdrawInputIrt,
} from "./fiat/serialize-request-withdraw";

// Ledger balance normalizer
export {
  normalizeGetAccountBalance,
  normalizeGetUserBalanceResponse,
  type GetAccountBalanceNormalized,
  type LedgerGetUserBalanceResponseNormalized,
} from "./ledger/normalize-balance";

// Prices normalizers
export {
  normalizeMarketStatsItem,
  normalizeMarketStatsResponse,
  type MarketStatsItemNormalized,
  type GetMarketStatsNormalized,
  type PricesGetMarketStatsResponseNormalized,
} from "./prices/normalize-market-stats";
export {
  normalizeCurrencyPriceItem,
  normalizeBulkCurrencyPricesResponse,
  type CurrencyPriceItemNormalized,
  type BulkCurrencyPriceNormalized,
  type PricesGetBulkCurrencyPricesResponseNormalized,
} from "./prices/normalize-currency-prices";
export {
  normalizeCandleDataPoint,
  normalizeGetCurrencySparkline,
  normalizeCurrencySparklineResponse,
  type CandleDataPointNormalized,
  type CurrencySparklineNormalized,
  type PricesGetCurrencySparklineResponseNormalized,
} from "./prices/normalize-currency-sparkline";

// KYC normalizers
export {
  normalizeActiveKycLimitationConfig,
  normalizeKycPublicLimitationsResponse,
  type ActiveKycLimitationConfigPublicNormalized,
  type KycPublicLimitationsResponseNormalized,
} from "./kyc/normalize-public-limitations";

// OTC normalizers
export {
  normalizeOTCQuote,
  normalizeOtcGetQuoteResponse,
  type OTCQuoteNormalized,
  type OtcGetQuoteResponseNormalized,
} from "./otc/normalize-quote";
export {
  normalizeOTCQuoteForBase,
  normalizeListQuotesForBase,
  normalizeOtcListQuotesForBaseResponse,
  type OTCQuoteForBaseNormalized,
  type ListQuotesForBaseNormalized,
  type OtcListQuotesForBaseResponseNormalized,
} from "./otc/normalize-quotes-for-base";
export {
  normalizeOTCTrade,
  normalizeSearchOTCTrades,
  normalizeOtcGetTradeResponse,
  normalizeOtcSearchTradesResponse,
  type OTCTradeNormalized,
  type SearchOTCTradesNormalized,
  type OtcGetTradeResponseNormalized,
  type OtcSearchTradesResponseNormalized,
} from "./otc/normalize-trade";
export {
  normalizeTradePreview,
  normalizeOtcPreviewTradeResponse,
  type TradePreviewNormalized,
  type OtcPreviewTradeResponseNormalized,
} from "./otc/normalize-preview";
export {
  normalizeLimitOrderParams,
  normalizeOtcGetLimitOrderParamsResponse,
  type LimitOrderParamsNormalized,
  type OtcGetLimitOrderParamsResponseNormalized,
} from "./otc/normalize-limit-order-params";
export {
  serializeCreateLimitOrderBody,
  type CreateLimitOrderInputIrt,
} from "./otc/serialize-limit-order";
export {
  normalizeOTCDiscount,
  normalizeOtcGetValidatedOtcDiscountResponse,
  type OTCDiscountNormalized,
  type OtcGetValidatedOtcDiscountResponseNormalized,
} from "./otc/normalize-discount";

// Referral normalizers
export {
  normalizeReferralLevel,
  normalizeReportGetCurrentReferralLevelResponse,
  type ReferralLevelNormalized,
  type ReportGetCurrentReferralLevelResponseNormalized,
} from "./referral/normalize-referral-level";
export {
  normalizeReferralTotalBonus,
  normalizeReportGetReferralTotalBonusResponse,
  type ReferralTotalBonusNormalized,
  type ReportGetReferralTotalBonusResponseNormalized,
} from "./referral/normalize-referral-total-bonus";
export {
  normalizeReferralCodeDetail,
  normalizeReportGetReferralCodeDetailResponse,
  type ReferralCodeDetailNormalized,
  type ReportGetReferralCodeDetailResponseNormalized,
} from "./referral/normalize-referral-code-detail";
export {
  normalizeRefereeDetail,
  normalizeReportGetRefereeDetailResponse,
  type RefereeDetailNormalized,
  type ReportGetRefereeDetailResponseNormalized,
} from "./referral/normalize-referee-detail";
export {
  normalizeRefereeItem,
  normalizeSearchReferees,
  normalizeReportSearchRefereesResponse,
  type RefereeItemNormalized,
  type SearchRefereesNormalized,
  type ReportSearchRefereesResponseNormalized,
} from "./referral/normalize-referees";
export {
  normalizeReferralBonusItem,
  normalizeSearchReferralBonuses,
  normalizeReportSearchReferralBonusesResponse,
  normalizeReferralBonusDetail,
  normalizeReportGetReferralBonusDetailResponse,
  type ReferralBonusItemNormalized,
  type SearchReferralBonusesNormalized,
  type ReportSearchReferralBonusesResponseNormalized,
  type ReferralBonusDetailNormalized,
  type ReportGetReferralBonusDetailResponseNormalized,
} from "./referral/normalize-referral-bonus";

export {
  normalizeDeliveryProducts,
  type DeliverySearchProductNormalized,
} from "./delivery/normalize-product";

export {
  normalizeDeliverySearchProducts,
  normalizeDeliverySearchProductsResponse,
  type DeliverySearchProductsNormalized,
  type DeliverySearchProductsResponseSuccessNormalized,
} from "./delivery/normalize-search-products";

export {
  normalizeDeliverySearchLine,
  type DeliverySearchLineNormalized,
} from "./delivery/normalize-line";

export {
  normalizeDeliverySearchLines,
  normalizeDeliverySearchLinesResponse,
  type DeliverySearchLinesNormalized,
  type DeliverySearchLinesResponseSuccessNormalized,
} from "./delivery/normalize-search-lines";

export {
  normalizeDeliverySearchOrder,
  normalizeDeliverySearchOrders,
  normalizeDeliverySearchOrdersResponse,
  type DeliverySearchOrderNormalized,
  type DeliverySearchOrdersNormalized,
  type DeliverySearchOrdersResponseSuccessNormalized,
} from "./delivery/normalize-search-orders";

// Wrapper hooks (normalized reads)
export { useLedgerGetPortfolioStatsNormalized } from "./hooks/use-ledger-get-portfolio-stats-normalized";
export {
  useApiRouterTypeFIATGetFiatDepositDetailNormalized,
  useApiRouterTypeFIATGetFiatWithdrawDetailNormalized,
  useApiRouterTypeFIATSearchFiatDepositsNormalized,
  useApiRouterTypeFIATSearchFiatWithdrawsNormalized,
  useApiRouterTypeFIATGetUserLimitationsNormalized,
  useApiRouterTypeFIATGetKycLimitationConfigsPublicNormalized,
  useLedgerListUserAccountsNormalized,
  useLedgerGetAllocationNormalized,
  useLedgerGetPortfolioHistoryNormalized,
  useLedgerGetUserBalanceNormalized,
  usePricesGetMarketStatsNormalized,
  usePricesGetBulkCurrencyPricesNormalized,
  usePricesGetCurrencySparklineNormalized,
  useOtcGetQuoteNormalized,
  useOtcGetLimitOrderParamsNormalized,
  useOtcListQuotesForBaseNormalized,
  useOtcSearchTradesNormalized,
  useOtcGetTradeNormalized,
  useOtcGetValidatedOtcDiscountNormalized,
  useDeliverySearchProductsNormalized,
  useDeliverySearchLinesNormalized,
  useDeliverySearchOrdersNormalized,
  useApiRouterTypeREPORTGetCurrentReferralLevelNormalized,
  useApiRouterTypeREPORTGetReferralTotalBonusNormalized,
  useApiRouterTypeREPORTGetReferralCodeDetailNormalized,
  useApiRouterTypeREPORTGetRefereeDetailNormalized,
  useApiRouterTypeREPORTSearchReferralBonusesNormalized,
  useApiRouterTypeREPORTSearchRefereesNormalized,
  useApiRouterTypeREPORTGetReferralBonusDetailNormalized,
  useApiRouterTypeMARKETINGGetCampaignNormalized,
  useApiRouterTypeMARKETINGSearchCampaignsNormalized,
  useApiRouterTypeMARKETINGSearchCampaignBonusNormalized,
  useApiRouterTypeMARKETINGGetCampaignBonusNormalized,
} from "./hooks/use-normalized";

// Wrapper hooks (serialized writes)
export {
  useApiRouterTypeFIATCreateManualDepositSerialized,
  useApiRouterTypeFIATRequestInstantWithdrawSerialized,
  useOtcPreviewLimitOrderSerialized,
  useOtcCreateLimitOrderSerialized,
  type OtcPreviewLimitOrderResponseNormalized,
  type OtcCreateLimitOrderResponseNormalized,
} from "./hooks/use-serialized";

// Gift codes (MARKETING router) — hand-written module kept as the public
// surface; the generated equivalents now exist in api.yaml but consumers still
// import these. See libs/data/src/marketing/types.ts.
export {
  GiftCodeType,
  GiftCodeVariantType,
  CampaignPayoutStatusType,
  type ClaimGiftCodeRestInputDTOV1,
  type ClaimGiftCodeOutputDTOV1,
  type UserGiftCodePayoutOutputDTOV1,
  type SearchUserGiftCodePayoutsOutputDTOV1,
  type MarketingSearchGiftCodePayoutsParams,
} from "./marketing/types";

export {
  marketingClaimGiftCode,
  marketingSearchGiftCodePayouts,
  getMarketingClaimGiftCodeUrl,
  getMarketingSearchGiftCodePayoutsUrl,
  getMarketingSearchGiftCodePayoutsQueryKey,
  getMarketingSearchGiftCodePayoutsQueryOptions,
  useMarketingClaimGiftCode,
  useMarketingSearchGiftCodePayouts,
  type MarketingGiftCodeError,
  type MarketingClaimGiftCodeMutationVariables,
  type MarketingClaimGiftCodeResponseSuccess,
  type MarketingSearchGiftCodePayoutsResponseSuccess,
} from "./marketing/gift-codes";

export {
  normalizeGiftCodePayout,
  normalizeSearchGiftCodePayouts,
  normalizeMarketingSearchGiftCodePayoutsResponse,
  type GiftCodePayoutNormalized,
  type SearchGiftCodePayoutsNormalized,
  type MarketingSearchGiftCodePayoutsResponseNormalized,
} from "./marketing/normalize-gift-code-payout";

export { useMarketingSearchGiftCodePayoutsNormalized } from "./marketing/use-gift-code-payouts-normalized";

// Campaigns (MARKETING router) — generated fetchers/hooks come from
// ./generated/api; these are the money-normalizing wrappers around them.
export {
  normalizeCampaign,
  normalizeSearchCampaigns,
  normalizeApiRouterTypeMARKETINGGetCampaignResponse,
  normalizeApiRouterTypeMARKETINGSearchCampaignsResponse,
  type CampaignNormalized,
  type SearchCampaignsNormalized,
  type ApiRouterTypeMARKETINGGetCampaignResponseNormalized,
  type ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized,
} from "./marketing/normalize-campaign";

export {
  serializeSearchCampaignsParams,
  type SearchCampaignsFilters,
} from "./marketing/serialize-search-campaigns-params";

export {
  normalizeCampaignBonus,
  normalizeSearchCampaignBonus,
  normalizeApiRouterTypeMARKETINGSearchCampaignBonusResponse,
  normalizeApiRouterTypeMARKETINGGetCampaignBonusResponse,
  type CampaignBonusNormalized,
  type SearchCampaignBonusNormalized,
  type ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized,
  type ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized,
} from "./marketing/normalize-campaign-bonus";

export {
  serializeSearchCampaignBonusParams,
  type SearchCampaignBonusFilters,
} from "./marketing/serialize-search-campaign-bonus-params";

export {
  normalizeApiRouterTypeREPORTSearchInternalDepositsResponse,
  normalizeInternalDeposit,
  normalizeSearchInternalDeposits,
  type ApiRouterTypeREPORTSearchInternalDepositsResponseNormalized,
  type SearchReportInternalDepositItemNormalized,
  type SearchReportInternalDepositsNormalized,
} from "./report/normalize-internal-deposits";
