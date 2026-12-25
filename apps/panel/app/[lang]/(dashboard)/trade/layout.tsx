/**
 * Trade Layout
 * Gates all trade routes (simple trade form, history, detail) on the TRADE
 * feature toggle.
 */

import React from "react";

import { FeatureGuardShell } from "@/components/features";

export default function TradeLayout({ children }: { children: React.ReactNode }) {
  return <FeatureGuardShell feature="TRADE">{children}</FeatureGuardShell>;
}
