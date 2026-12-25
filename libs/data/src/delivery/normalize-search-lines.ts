import type { deliverySearchLinesResponseSuccess } from "../generated/api";
import type { SearchDeliveryLinesOutputDTOV1 } from "../generated/model";
import { normalizeDeliverySearchLine, type DeliverySearchLineNormalized } from "./normalize-line";

export interface DeliverySearchLinesNormalized extends Omit<
  SearchDeliveryLinesOutputDTOV1,
  "items"
> {
  items: DeliverySearchLineNormalized[];
}

export interface DeliverySearchLinesResponseSuccessNormalized extends Omit<
  deliverySearchLinesResponseSuccess,
  "data"
> {
  data: DeliverySearchLinesNormalized;
}

export function normalizeDeliverySearchLines(
  payload: SearchDeliveryLinesOutputDTOV1,
): DeliverySearchLinesNormalized {
  return {
    ...payload,
    items: payload.items.map(normalizeDeliverySearchLine),
  };
}

export function normalizeDeliverySearchLinesResponse(
  response: deliverySearchLinesResponseSuccess,
): DeliverySearchLinesResponseSuccessNormalized {
  return {
    ...response,
    data: normalizeDeliverySearchLines(response.data),
  };
}
