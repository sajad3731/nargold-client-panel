import { apiFetch } from "@nargold/data/demo";
import { cacheLife } from "next/cache";

import type { GetUserFeaturesOutputDictDTO } from "@nargold/data";

import { PUBLIC_FEATURE_KEYS, type PublicFeatureKey, type PublicFeatures } from "./feature-keys";

export * from "./feature-keys";

/**
 * Fetches the public features dict on the server inside a `"use cache"` scope,
 * so pages and the header render with the right state already in the HTML — no
 * client-side loading window or flicker. Fails open: any fetch error yields an
 * empty dict and every feature resolves to visible.
 */
async function fetchFeatures(): Promise<GetUserFeaturesOutputDictDTO> {
  "use cache";
  cacheLife("minutes");
  try {
    const res = await apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/features`);
    if (!res.ok) return {};
    return (await res.json()) as GetUserFeaturesOutputDictDTO;
  } catch {
    return {};
  }
}

export async function getPublicFeatures(): Promise<PublicFeatures> {
  const features = await fetchFeatures();
  const entries = Object.values(PUBLIC_FEATURE_KEYS).map(
    (key) => [key, features[key]?.display_type !== "HIDDEN"] as const,
  );
  return Object.fromEntries(entries) as PublicFeatures;
}

export async function isPublicFeatureVisible(key: PublicFeatureKey): Promise<boolean> {
  const features = await getPublicFeatures();
  return features[key];
}
