import { rialToIrt, type Irt } from "@nargold/utils";

import type { ledgerGetPortfolioHistoryResponseSuccess } from "../generated/api";
import type { GetPortfolioHistoryOutputDTOV1 } from "../generated/model/getPortfolioHistoryOutputDTOV1";
import type { PortfolioHistoryDataPointOutputDTOV1 } from "../generated/model/portfolioHistoryDataPointOutputDTOV1";

export interface PortfolioHistoryDataPointNormalized extends Omit<
  PortfolioHistoryDataPointOutputDTOV1,
  "total_value_irr"
> {
  total_value_irt: Irt;
}

export interface GetPortfolioHistoryNormalized extends Omit<
  GetPortfolioHistoryOutputDTOV1,
  "data_points"
> {
  data_points: PortfolioHistoryDataPointNormalized[];
}

export interface LedgerGetPortfolioHistoryResponseNormalized extends Omit<
  ledgerGetPortfolioHistoryResponseSuccess,
  "data"
> {
  data: GetPortfolioHistoryNormalized;
}

export function normalizePortfolioHistoryDataPoint(
  point: PortfolioHistoryDataPointOutputDTOV1,
): PortfolioHistoryDataPointNormalized {
  const { total_value_irr, ...rest } = point;
  return {
    ...rest,
    total_value_irt: rialToIrt(total_value_irr),
  };
}

export function normalizeGetPortfolioHistory(
  payload: GetPortfolioHistoryOutputDTOV1,
): GetPortfolioHistoryNormalized {
  return {
    ...payload,
    data_points: payload.data_points.map(normalizePortfolioHistoryDataPoint),
  };
}

export function normalizeGetPortfolioHistoryResponse(
  response: ledgerGetPortfolioHistoryResponseSuccess,
): LedgerGetPortfolioHistoryResponseNormalized {
  return {
    ...response,
    data: normalizeGetPortfolioHistory(response.data),
  };
}
