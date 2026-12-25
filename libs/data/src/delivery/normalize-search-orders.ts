import { decimalize } from "@nargold/utils";

import type { deliverySearchOrdersResponseSuccess } from "../generated/api";
import type { DeliveryOrderOutputDTOV1, SearchDeliveryOrdersOutputDTOV1 } from "../generated/model";

export interface DeliverySearchOrderNormalized extends DeliveryOrderOutputDTOV1 {}

export interface DeliverySearchOrdersNormalized extends Omit<
  SearchDeliveryOrdersOutputDTOV1,
  "items"
> {
  items: DeliverySearchOrderNormalized[];
}

export interface DeliverySearchOrdersResponseSuccessNormalized extends Omit<
  deliverySearchOrdersResponseSuccess,
  "data"
> {
  data: DeliverySearchOrdersNormalized;
}

export function normalizeDeliverySearchOrder(
  order: DeliveryOrderOutputDTOV1,
): DeliverySearchOrderNormalized {
  return {
    ...order,
    total_settlement_grams: decimalize(order.total_settlement_grams).toFixed(),
  };
}

export function normalizeDeliverySearchOrders(
  payload: SearchDeliveryOrdersOutputDTOV1,
): DeliverySearchOrdersNormalized {
  return {
    ...payload,
    items: payload.items.map(normalizeDeliverySearchOrder),
  };
}

export function normalizeDeliverySearchOrdersResponse(
  response: deliverySearchOrdersResponseSuccess,
): DeliverySearchOrdersResponseSuccessNormalized {
  return {
    ...response,
    data: normalizeDeliverySearchOrders(response.data),
  };
}
