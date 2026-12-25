/**
 * Unified API error-handling layer (panel side). Pairs with the shared envelope
 * types/guard/dispatcher in `@nargold/data` and `docs/API_ERRORS.md`.
 */
export {
  createPanelQueryClient,
  SUPPRESS_ERROR_TOAST,
  SUPPRESS_QUERY_ERROR_TOAST,
} from "./query-client";
export {
  useApiFormError,
  type ApiFormAlert,
  type UseApiFormErrorOptions,
  type UseApiFormErrorReturn,
} from "./use-api-form-error";
export {
  ACTION_CODES,
  defaultActionRegistry,
  type ApiErrorAction,
  type ApiErrorActionCode,
  type ApiErrorActionRegistry,
} from "./api-error-actions";
export { getGenericApiErrorMessage } from "./generic-message";
export { isAuthRoute, localeFromPathname } from "./routes";
export {
  API_PATH,
  useInvalidatePaths,
  useInvalidateAfterTrade,
  useInvalidateAfterLimitOrder,
  useInvalidateAfterWithdraw,
  useInvalidateAfterDeposit,
  useInvalidateBankAccounts,
  useInvalidateAfterKyc,
  useInvalidateAfterDelivery,
  useInvalidateAuthCredentials,
} from "./invalidation";
