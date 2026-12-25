/**
 * Wallet Layout
 * Gates the wallet route on the WALLET feature toggle. PnL widgets inside the
 * page are gated by FeatureGate on WALLET_PNL (not a route guard — PnL is not
 * a standalone route).
 */

import React from "react";

import { FeatureGuardShell } from "@/components/features";

export default function WalletLayout({ children }: { children: React.ReactNode }) {
  return <FeatureGuardShell feature="WALLET">{children}</FeatureGuardShell>;
}
