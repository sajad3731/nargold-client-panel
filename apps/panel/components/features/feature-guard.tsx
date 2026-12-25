"use client";

/**
 * Feature Guard Component
 * Protects a route subtree behind a backend feature toggle (mirrors
 * `AuthGuard`'s loading + gate pattern).
 *
 * - Loading → full-screen spinner (same treatment as AuthGuard); never flash
 *   the Forbidden view.
 * - HIDDEN or DISABLED → render the Forbidden view in place (no redirect; the
 *   URL is preserved).
 * - VISIBLE → render children.
 *
 * Nest guards per route segment (section layout guards the parent key, sub
 * route guards its child key); the backend pre-aggregates parent states, so
 * each guard reads only its own key.
 */
import React from "react";

import { Spinner } from "@nargold/uikit";

import { useFeature, type FeatureKey } from "@/lib/features";

import { FeatureForbidden } from "./feature-forbidden";

interface FeatureGuardProps {
  feature: FeatureKey;
  children: React.ReactNode;
}

export function FeatureGuard({ feature, children }: FeatureGuardProps) {
  const { state, isLoading } = useFeature(feature);

  // Show loading while the features query resolves (same as AuthGuard)
  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8 text-primary" />
          <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  switch (state.displayType) {
    case "VISIBLE":
      return <>{children}</>;
    case "DISABLED":
    case "HIDDEN":
      return <FeatureForbidden state={state} />;
    default: {
      const unexpected: never = state.displayType;
      throw new Error(`Unhandled feature display type: ${String(unexpected)}`);
    }
  }
}
