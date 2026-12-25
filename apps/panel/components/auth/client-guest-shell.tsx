"use client";

/**
 * Thin client boundary for GuestGuard so auth layouts can remain Server Components.
 */
import React from "react";

import { GuestGuard } from "./auth-guard";

interface ClientGuestShellProps {
  children: React.ReactNode;
}

export function ClientGuestShell({ children }: ClientGuestShellProps) {
  return <GuestGuard>{children}</GuestGuard>;
}
