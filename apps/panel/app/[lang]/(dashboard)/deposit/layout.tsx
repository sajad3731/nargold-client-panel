/**
 * Deposit Layout
 * Gates all deposit routes on the DEPOSIT feature toggle. Sub-routes add
 * their own, more specific guards (deposit/fiat → DEPOSIT_FIAT, …); the
 * backend pre-aggregates parent states, so each guard reads only its own key.
 * DepositBackGuard forces browser Back to `/wallet`; the in-app back button
 * follows the back stack.
 */

import React from "react";

import { DepositBackGuard } from "@/components/deposit/deposit-back-guard";
import { FeatureGuardShell } from "@/components/features";

export default function DepositLayout({ children }: { children: React.ReactNode }) {
  return (
    <FeatureGuardShell feature="DEPOSIT">
      <DepositBackGuard>{children}</DepositBackGuard>
    </FeatureGuardShell>
  );
}
