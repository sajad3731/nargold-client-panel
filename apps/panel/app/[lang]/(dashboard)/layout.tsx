/**
 * Dashboard Layout
 * Server shell — auth + bottom nav live in ClientAuthShell.
 * CoreRoutesPrefetcher warms /trade, /wallet, /history on idle after the
 * authenticated shell hydrates (children only render once auth is confirmed).
 *
 * BannerPrefetch sits *outside* ClientAuthShell on purpose: the banner image is
 * this page's LCP element, and its URL only arrives with the /ui-elements
 * response. Inside the gate that request would queue behind auth resolution and
 * the carousel's own `ssr:false` chunk; out here it starts during hydration.
 */

import React from "react";

import { ClientAuthShell } from "@/components/auth";
import { CoreRoutesPrefetcher } from "@/components/navigation/core-routes-prefetcher";

import { BannerPrefetch } from "../_components/dashboard/BannerPrefetch";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <>
      <BannerPrefetch uiComponentType="DASHBOARD" />
      <ClientAuthShell withBottomNav>
        <CoreRoutesPrefetcher />
        {children}
      </ClientAuthShell>
    </>
  );
}
