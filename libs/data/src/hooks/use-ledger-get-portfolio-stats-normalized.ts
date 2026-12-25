import { useQuery, type QueryKey, type UseQueryResult } from "@tanstack/react-query";

import {
  getLedgerGetPortfolioStatsQueryOptions,
  type LedgerGetPortfolioStatsQueryError,
} from "../generated/api";
import type { LedgerGetPortfolioStatsParams } from "../generated/model/ledgerGetPortfolioStatsParams";
import { normalizePortfolioStatsResponse } from "../ledger/normalize-portfolio-stats";

type NormalizedPortfolioStatsResponse = ReturnType<typeof normalizePortfolioStatsResponse>;

/**
 * Like `useLedgerGetPortfolioStats`, but normalizes `total_value_irr` and
 * `change_24h_amount_irr` from Rial to Toman (÷10) via React Query `select`.
 */
export function useLedgerGetPortfolioStatsNormalized(
  userUuid: string,
  params?: LedgerGetPortfolioStatsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getLedgerGetPortfolioStatsQueryOptions<NormalizedPortfolioStatsResponse>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  },
): UseQueryResult<NormalizedPortfolioStatsResponse, LedgerGetPortfolioStatsQueryError> & {
  queryKey: QueryKey;
} {
  const queryOptions = getLedgerGetPortfolioStatsQueryOptions<NormalizedPortfolioStatsResponse>(
    userUuid,
    params,
    {
      ...options,
      query: {
        ...options?.query,
        select: normalizePortfolioStatsResponse,
      },
    } as Parameters<
      typeof getLedgerGetPortfolioStatsQueryOptions<NormalizedPortfolioStatsResponse>
    >[2],
  );

  const query = useQuery(queryOptions) as UseQueryResult<
    NormalizedPortfolioStatsResponse,
    LedgerGetPortfolioStatsQueryError
  > & { queryKey: QueryKey };

  // eslint-disable-next-line react-hooks/immutability -- same contract as orval's generated hooks: queryKey is attached to the tracked result (spreading it would subscribe to every field)
  query.queryKey = queryOptions.queryKey;

  return query;
}
