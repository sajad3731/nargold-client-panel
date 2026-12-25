import { rialToIrt, type Irt } from "@nargold/utils";

import type { pricesGetCurrencySparklineResponseSuccess } from "../generated/api";
import type { CandleDataPointDTO } from "../generated/model/candleDataPointDTO";
import type { CurrencySparklineOutputDTOV1 } from "../generated/model/currencySparklineOutputDTOV1";

/**
 * Sparkline OHLC candles are priced in Rial (quote currency IRR). The UI works
 * in Toman, so each price field (`open`/`close`/`high`/`low`) is converted with
 * `rialToIrt` (÷10). `timestamp` and `volume` are passed through untouched.
 */
export interface CandleDataPointNormalized extends Omit<
  CandleDataPointDTO,
  "open" | "close" | "high" | "low"
> {
  open: Irt;
  close: Irt;
  high: Irt;
  low: Irt;
}

export interface CurrencySparklineNormalized extends Omit<CurrencySparklineOutputDTOV1, "candles"> {
  candles: CandleDataPointNormalized[];
}

export interface PricesGetCurrencySparklineResponseNormalized extends Omit<
  pricesGetCurrencySparklineResponseSuccess,
  "data"
> {
  data: CurrencySparklineNormalized;
}

export function normalizeCandleDataPoint(candle: CandleDataPointDTO): CandleDataPointNormalized {
  const { open, close, high, low, ...rest } = candle;
  return {
    ...rest,
    open: rialToIrt(open),
    close: rialToIrt(close),
    high: rialToIrt(high),
    low: rialToIrt(low),
  };
}

export function normalizeGetCurrencySparkline(
  payload: CurrencySparklineOutputDTOV1,
): CurrencySparklineNormalized {
  return { ...payload, candles: payload.candles.map(normalizeCandleDataPoint) };
}

export function normalizeCurrencySparklineResponse(
  response: pricesGetCurrencySparklineResponseSuccess,
): PricesGetCurrencySparklineResponseNormalized {
  return { ...response, data: normalizeGetCurrencySparkline(response.data) };
}
