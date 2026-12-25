/**
 * Fiat Withdraw Layout
 * Gates the fiat withdraw routes on the WITHDRAWAL_FIAT feature toggle (the
 * parent withdraw/layout.tsx guards WITHDRAWAL).
 */

import React from "react";

import { FeatureGuardShell } from "@/components/features";

export default function WithdrawFiatLayout({ children }: { children: React.ReactNode }) {
  return <FeatureGuardShell feature="WITHDRAWAL_FIAT">{children}</FeatureGuardShell>;
}
