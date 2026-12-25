import type { deliverySearchProductsResponseSuccess } from "../generated/api";
import type { SearchDeliveryProductsOutputDTOV1 } from "../generated/model";
import {
  normalizeDeliveryProducts,
  type DeliverySearchProductNormalized,
} from "./normalize-product";

export interface DeliverySearchProductsNormalized extends Omit<
  SearchDeliveryProductsOutputDTOV1,
  "items"
> {
  items: DeliverySearchProductNormalized[];
}

export interface DeliverySearchProductsResponseSuccessNormalized extends Omit<
  deliverySearchProductsResponseSuccess,
  "data"
> {
  data: DeliverySearchProductsNormalized;
}

export function normalizeDeliverySearchProducts(
  payload: SearchDeliveryProductsOutputDTOV1,
): DeliverySearchProductsNormalized {
  return {
    ...payload,
    items: payload.items.map(normalizeDeliveryProducts),
  };
}

export function normalizeDeliverySearchProductsResponse(
  response: deliverySearchProductsResponseSuccess,
): DeliverySearchProductsResponseSuccessNormalized {
  return {
    ...response,
    data: normalizeDeliverySearchProducts(response.data),
  };
}
