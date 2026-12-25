/**
 * Fiat Deposit Layout
 * Gates the fiat deposit routes on the DEPOSIT_FIAT feature toggle (the
 * parent deposit/layout.tsx guards DEPOSIT; card-to-card / account-to-account
 * pages guard their own leaf keys).
 */

import React from "react";

import { FeatureGuardShell } from "@/components/features";

export default function DepositFiatLayout({ children }: { children: React.ReactNode }) {
  return <FeatureGuardShell feature="DEPOSIT_FIAT">{children}</FeatureGuardShell>;
}
