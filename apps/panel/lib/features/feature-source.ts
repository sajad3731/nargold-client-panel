import type { QueryFunction } from "@tanstack/react-query";

import {
  apiRouterTypeUSERGetFeatures,
  apiRouterTypeUSERGetUserFeatures,
  getApiRouterTypeUSERGetFeaturesQueryKey,
  getApiRouterTypeUSERGetUserFeaturesQueryKey,
  type apiRouterTypeUSERGetUserFeaturesResponseSuccess,
} from "@nargold/data";

export type RawFeaturesResponse = apiRouterTypeUSERGetUserFeaturesResponseSuccess;

export interface FeatureSource {
  queryKey: readonly unknown[];
  queryFn: QueryFunction<RawFeaturesResponse>;
  /** False while the auth state is unknown, so no endpoint can be chosen yet. */
  enabled: boolean;
}

/**
 * Selects the features data source by auth state. A factory rather than
 * conditional hooks (hooks cannot be called conditionally); both branches use
 * the Orval-generated fetchers and query-key helpers, so everything flows
 * through `customFetch` (auth header, global 401 handling) — no second fetch
 * path.
 */
export function createFeatureSource(params: {
  isAuthenticated: boolean;
  isAuthInitialized: boolean;
  userUuid?: string;
}): FeatureSource {
  const { isAuthenticated, isAuthInitialized, userUuid } = params;

  if (isAuthenticated && userUuid) {
    return {
      queryKey: getApiRouterTypeUSERGetUserFeaturesQueryKey(userUuid),
      queryFn: ({ signal }) => apiRouterTypeUSERGetUserFeatures(userUuid, { signal }),
      enabled: true,
    };
  }

  // Auth starts out "signed out" until `initializeAuth` has read the tokens, so
  // this branch waits for it: a signed-in reload must not read public toggles
  // before its own.
  return {
    queryKey: getApiRouterTypeUSERGetFeaturesQueryKey(),
    queryFn: ({ signal }) => apiRouterTypeUSERGetFeatures({ signal }),
    enabled: isAuthInitialized,
  };
}
