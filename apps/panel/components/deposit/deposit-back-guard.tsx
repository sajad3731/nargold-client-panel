"use client";

/**
 * Deposit back guard
 * Ensures browser Back from any deposit route lands on `/wallet` via
 * `router.replace`, never by walking gateway/payment history. The in-app back
 * button follows the back stack, which only holds in-app pages.
 */
import React from "react";

import { useExplicitBackTarget } from "@/hooks/use-explicit-back-target";

interface DepositBackGuardProps {
  children: React.ReactNode;
}

export function DepositBackGuard({ children }: DepositBackGuardProps) {
  useExplicitBackTarget("/wallet");
  return <>{children}</>;
}
