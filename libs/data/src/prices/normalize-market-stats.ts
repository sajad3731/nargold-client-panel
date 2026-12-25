import { rialToIrt, type Irt } from "@nargold/utils";

import type { pricesGetMarketStatsResponseSuccess } from "../generated/api";
import type { GetMarketStatsOutputDTOV1 } from "../generated/model/getMarketStatsOutputDTOV1";
import type { MarketStatsItemOutputDTOV1 } from "../generated/model/marketStatsItemOutputDTOV1";

export interface MarketStatsItemNormalized extends Omit<
  MarketStatsItemOutputDTOV1,
  "price_in_irr" | "high_24h" | "low_24h" | "ath"
> {
  price_in_irt: Irt;
  high_24h: Irt | null;
  low_24h: Irt | null;
  ath: Irt | null;
}

export interface GetMarketStatsNormalized extends Omit<GetMarketStatsOutputDTOV1, "items"> {
  items: MarketStatsItemNormalized[];
}

export interface PricesGetMarketStatsResponseNormalized extends Omit<
  pricesGetMarketStatsResponseSuccess,
  "data"
> {
  data: GetMarketStatsNormalized;
}

export function normalizeMarketStatsItem(
  item: MarketStatsItemOutputDTOV1,
): MarketStatsItemNormalized {
  const { price_in_irr, high_24h, low_24h, ath, ...rest } = item;
  // `change_24h` / `change_7d` / `change_30d` are percentages (left as-is);
  // `high_24h` / `low_24h` / `ath` are Rial prices → Toman, preserving null.
  return {
    ...rest,
    price_in_irt: rialToIrt(price_in_irr),
    high_24h: high_24h == null ? null : rialToIrt(high_24h),
    low_24h: low_24h == null ? null : rialToIrt(low_24h),
    ath: ath == null ? null : rialToIrt(ath),
  };
}

export function normalizeMarketStatsResponse(
  response: pricesGetMarketStatsResponseSuccess,
): PricesGetMarketStatsResponseNormalized {
  return {
    ...response,
    data: { ...response.data, items: response.data.items.map(normalizeMarketStatsItem) },
  };
}
