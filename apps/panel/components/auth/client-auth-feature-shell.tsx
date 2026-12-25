"use client";

/**
 * Thin client boundary: AuthGuard + FeatureGuard for protected feature sections.
 */
import React from "react";

import { FeatureGuard } from "@/components/features";
import type { FeatureKey } from "@/lib/features";

import { AuthGuard } from "./auth-guard";

interface ClientAuthFeatureShellProps {
  feature: FeatureKey;
  children: React.ReactNode;
  loginPath?: string;
}

export function ClientAuthFeatureShell({
  feature,
  children,
  loginPath,
}: ClientAuthFeatureShellProps) {
  return (
    <AuthGuard loginPath={loginPath}>
      <FeatureGuard feature={feature}>{children}</FeatureGuard>
    </AuthGuard>
  );
}
