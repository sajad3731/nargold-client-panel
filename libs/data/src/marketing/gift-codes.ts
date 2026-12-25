/**
 * Gift-code fetchers + React Query hooks (MARKETING router).
 *
 * PROVISIONAL — see `./types.ts`. Shaped exactly like the Orval output so the
 * eventual generated module is a drop-in replacement:
 * - query keys are a SINGLE-element array holding the request path, which is
 *   what `useInvalidatePaths` substring-matches on (see docs/CACHING.md),
 * - fetchers return `{ data, status, headers }` from `customFetch`,
 * - hooks take the same `{ query }` / `{ mutation }` options bag, so
 *   `SUPPRESS_ERROR_TOAST` and friends keep working.
 */

import {
  useMutation,
  useQuery,
  type QueryFunction,
  type QueryKey,
  type UseMutationOptions,
  type UseMutationResult,
  type UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";

import type { ApiError } from "../api-error";
import { customFetch, type ErrorType } from "../custom-fetch";
import type {
  ClaimGiftCodeOutputDTOV1,
  ClaimGiftCodeRestInputDTOV1,
  MarketingSearchGiftCodePayoutsParams,
  SearchUserGiftCodePayoutsOutputDTOV1,
} from "./types";

export type MarketingGiftCodeError = ErrorType<ApiError>;

/* -------------------------------------------------------------------------- */
/* Search gift-code payouts                                                    */
/* -------------------------------------------------------------------------- */

export type MarketingSearchGiftCodePayoutsResponseSuccess = {
  data: SearchUserGiftCodePayoutsOutputDTOV1;
  status: 200;
  headers: Headers;
};

export const getMarketingSearchGiftCodePayoutsUrl = (
  userUuid: string,
  params?: MarketingSearchGiftCodePayoutsParams,
): string => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value === undefined) return;
    // Array filters repeat the key, matching the backend's `list` query params.
    if (Array.isArray(value)) {
      value.forEach((entry) => normalizedParams.append(key, String(entry)));
      return;
    }
    normalizedParams.append(key, value === null ? "null" : String(value));
  });

  const stringifiedParams = normalizedParams.toString();
  const path = `/api/v1/users/${userUuid}/marketing/gift-codes/payouts`;

  return stringifiedParams.length > 0 ? `${path}?${stringifiedParams}` : path;
};

export const marketingSearchGiftCodePayouts = async (
  userUuid: string,
  params?: MarketingSearchGiftCodePayoutsParams,
  options?: RequestInit,
): Promise<MarketingSearchGiftCodePayoutsResponseSuccess> =>
  customFetch<MarketingSearchGiftCodePayoutsResponseSuccess>(
    getMarketingSearchGiftCodePayoutsUrl(userUuid, params),
    { ...options, method: "GET" },
  );

export const getMarketingSearchGiftCodePayoutsQueryKey = (
  userUuid?: string,
  params?: MarketingSearchGiftCodePayoutsParams,
) =>
  [`/api/v1/users/${userUuid}/marketing/gift-codes/payouts`, ...(params ? [params] : [])] as const;

export const getMarketingSearchGiftCodePayoutsQueryOptions = <
  TData = MarketingSearchGiftCodePayoutsResponseSuccess,
  TError = MarketingGiftCodeError,
>(
  userUuid: string,
  params?: MarketingSearchGiftCodePayoutsParams,
  options?: {
    query?: Partial<UseQueryOptions<MarketingSearchGiftCodePayoutsResponseSuccess, TError, TData>>;
  },
) => {
  const { query: queryOptions } = options ?? {};

  const queryKey =
    queryOptions?.queryKey ?? getMarketingSearchGiftCodePayoutsQueryKey(userUuid, params);

  const queryFn: QueryFunction<MarketingSearchGiftCodePayoutsResponseSuccess> = ({ signal }) =>
    marketingSearchGiftCodePayouts(userUuid, params, { signal });

  return {
    queryKey,
    queryFn,
    enabled: !!userUuid,
    ...queryOptions,
  } as UseQueryOptions<MarketingSearchGiftCodePayoutsResponseSuccess, TError, TData> & {
    queryKey: QueryKey;
  };
};

/**
 * @summary Search Gift Code Payouts
 */
export function useMarketingSearchGiftCodePayouts<
  TData = MarketingSearchGiftCodePayoutsResponseSuccess,
  TError = MarketingGiftCodeError,
>(
  userUuid: string,
  params?: MarketingSearchGiftCodePayoutsParams,
  options?: {
    query?: Partial<UseQueryOptions<MarketingSearchGiftCodePayoutsResponseSuccess, TError, TData>>;
  },
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = getMarketingSearchGiftCodePayoutsQueryOptions(userUuid, params, options);

  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
  };
  // eslint-disable-next-line react-hooks/immutability -- same contract as orval's generated hooks: queryKey is attached to the tracked result (spreading it would subscribe to every field)
  query.queryKey = queryOptions.queryKey;

  return query;
}

/* -------------------------------------------------------------------------- */
/* Claim gift code                                                             */
/* -------------------------------------------------------------------------- */

export type MarketingClaimGiftCodeResponseSuccess = {
  data: ClaimGiftCodeOutputDTOV1;
  status: 200;
  headers: Headers;
};

export const getMarketingClaimGiftCodeUrl = (userUuid: string): string =>
  `/api/v1/users/${userUuid}/marketing/gift-codes/claim`;

export const marketingClaimGiftCode = async (
  userUuid: string,
  data: ClaimGiftCodeRestInputDTOV1,
  options?: RequestInit,
): Promise<MarketingClaimGiftCodeResponseSuccess> =>
  customFetch<MarketingClaimGiftCodeResponseSuccess>(getMarketingClaimGiftCodeUrl(userUuid), {
    ...options,
    method: "POST",
    headers: { "Content-Type": "application/json", ...options?.headers },
    body: JSON.stringify(data),
  });

export type MarketingClaimGiftCodeMutationVariables = {
  userUuid: string;
  data: ClaimGiftCodeRestInputDTOV1;
};

/**
 * @summary Claim Gift Code
 */
export function useMarketingClaimGiftCode<
  TError = MarketingGiftCodeError,
  TContext = unknown,
>(options?: {
  mutation?: UseMutationOptions<
    MarketingClaimGiftCodeResponseSuccess,
    TError,
    MarketingClaimGiftCodeMutationVariables,
    TContext
  >;
}): UseMutationResult<
  MarketingClaimGiftCodeResponseSuccess,
  TError,
  MarketingClaimGiftCodeMutationVariables,
  TContext
> {
  const { mutation: mutationOptions } = options ?? {};

  return useMutation({
    mutationFn: ({ userUuid, data }: MarketingClaimGiftCodeMutationVariables) =>
      marketingClaimGiftCode(userUuid, data),
    ...mutationOptions,
  });
}
