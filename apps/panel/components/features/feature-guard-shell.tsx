"use client";

/**
 * Thin client boundary for FeatureGuard so feature layouts can remain Server Components.
 */
import React from "react";

import type { FeatureKey } from "@/lib/features";

import { FeatureGuard } from "./feature-guard";

interface FeatureGuardShellProps {
  feature: FeatureKey;
  children: React.ReactNode;
}

export function FeatureGuardShell({ feature, children }: FeatureGuardShellProps) {
  return <FeatureGuard feature={feature}>{children}</FeatureGuard>;
}
