"use client";

/**
 * Thin client boundary for AuthGuard so route layouts can remain Server Components.
 */
import React from "react";

import { BottomNav } from "@/components/bottom-nav";

import { AuthGuard } from "./auth-guard";

interface ClientAuthShellProps {
  children: React.ReactNode;
  /** When true, render the mobile bottom nav inside the authenticated shell. */
  withBottomNav?: boolean;
  loginPath?: string;
}

export function ClientAuthShell({
  children,
  withBottomNav = false,
  loginPath,
}: ClientAuthShellProps) {
  return (
    <AuthGuard loginPath={loginPath}>
      {children}
      {withBottomNav ? <BottomNav /> : null}
    </AuthGuard>
  );
}
