"use client";

/**
 * Thin client boundary for VerificationGuard (± FeatureGuard) so verification
 * layouts can remain Server Components.
 */
import React from "react";

import { FeatureGuard } from "@/components/features";
import type { FeatureKey } from "@/lib/features";

import { VerificationGuard } from "./verification-guard";

interface ClientVerificationShellProps {
  level: 1 | 2;
  children: React.ReactNode;
  /** When set, wrap VerificationGuard with a FeatureGuard for this key. */
  feature?: FeatureKey;
}

export function ClientVerificationShell({
  level,
  children,
  feature,
}: ClientVerificationShellProps) {
  const gated = <VerificationGuard level={level}>{children}</VerificationGuard>;

  if (!feature) {
    return gated;
  }

  return <FeatureGuard feature={feature}>{gated}</FeatureGuard>;
}
