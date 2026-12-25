"use client";

/**
 * Feature Gate Component
 * Render-prop UI gate for buttons/links/menu items that navigate to a
 * feature. No `React.cloneElement` injection — fragile and breaks Radix
 * `asChild`; callers receive `{ displayType, badge }` and render accordingly
 * (or use the thin `FeatureButton` / `FeatureLink` wrappers).
 *
 * - Loading → null (no flash of an interactive control that later disables).
 * - HIDDEN → null.
 * - VISIBLE / DISABLED → children({ displayType, badge }).
 */
import React from "react";

import { useFeature, type FeatureKey, type FeatureState } from "@/lib/features";

export interface FeatureGateRenderProps {
  displayType: "VISIBLE" | "DISABLED";
  badge?: FeatureState["badge"];
}

interface FeatureGateProps {
  feature: FeatureKey;
  children: (props: FeatureGateRenderProps) => React.ReactNode;
}

export function FeatureGate({ feature, children }: FeatureGateProps) {
  const { state, isLoading } = useFeature(feature);

  if (isLoading) {
    return null;
  }

  switch (state.displayType) {
    case "HIDDEN":
      return null;
    case "VISIBLE":
    case "DISABLED":
      return <>{children({ displayType: state.displayType, badge: state.badge })}</>;
    default: {
      const unexpected: never = state.displayType;
      throw new Error(`Unhandled feature display type: ${String(unexpected)}`);
    }
  }
}
