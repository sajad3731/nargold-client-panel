"use client";

import type { FeatureKey } from "./feature-keys";
import type { FeatureState } from "./feature-types";
import { useFeatures } from "./use-features";

/**
 * Fail-open default: a key absent from the response — and any query error or
 * unavailability — resolves to VISIBLE. The backend hides/disables features
 * explicitly, so absence means unrestricted; the client gate is UX only and
 * must never block the panel because the features call failed.
 */
const VISIBLE_STATE: FeatureState = { displayType: "VISIBLE" };

export function useFeature(key: FeatureKey): {
  state: FeatureState;
  isLoading: boolean;
} {
  const query = useFeatures();
  return {
    state: query.data?.[key] ?? VISIBLE_STATE,
    isLoading: query.isLoading,
  };
}
