import type { ApiRouterTypeMARKETINGSearchCampaignsParams } from "../generated/model/apiRouterTypeMARKETINGSearchCampaignsParams";
import type { CampaignSortFieldType } from "../generated/model/campaignSortFieldType";
import type { SortOrderType } from "../generated/model/sortOrderType";

/** The filter shape the UI works in: camelCase keys and 1-based pages. */
export interface SearchCampaignsFilters {
  sortField?: CampaignSortFieldType;
  sortOrder?: SortOrderType;
  page?: number;
  pageSize?: number;
}

/**
 * Turns the UI filters into the wire query params, omitting every absent value
 * rather than emitting it as `undefined`. The params object is the second
 * element of the React Query key, so a stray `undefined` would fragment the
 * cache.
 */
export function serializeSearchCampaignsParams(
  filters?: SearchCampaignsFilters,
): ApiRouterTypeMARKETINGSearchCampaignsParams {
  const params: ApiRouterTypeMARKETINGSearchCampaignsParams = {};
  if (!filters) return params;

  if (filters.sortField !== undefined) params.sort_field = filters.sortField;
  if (filters.sortOrder !== undefined) params.sort_order = filters.sortOrder;
  if (filters.page !== undefined) params.page = filters.page;
  if (filters.pageSize !== undefined) params.page_size = filters.pageSize;

  return params;
}
