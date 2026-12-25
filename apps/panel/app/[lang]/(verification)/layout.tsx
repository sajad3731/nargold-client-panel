/**
 * Verification Layout
 * Server shell — AuthGuard + FeatureGuard live in ClientAuthFeatureShell.
 * Leave confirm (browser Back / cancel) lives in VerificationLeaveGuard.
 * No header, no footer. Centered container with content width 419px and radius 24px.
 * The mobile card is full-height, so it pads the iOS status-bar / home-indicator insets itself.
 */

import React from "react";

import { ClientAuthFeatureShell } from "@/components/auth";
import { VerificationLeaveGuard } from "@/components/verification/verification-leave-guard";

interface VerificationLayoutProps {
  children: React.ReactNode;
}

export default function VerificationLayout({ children }: VerificationLayoutProps) {
  return (
    <ClientAuthFeatureShell feature="VERIFICATION">
      <VerificationLeaveGuard>
        <div className="flex min-h-dvh items-center justify-center bg-primary-foreground md:p-4">
          <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-background p-4 pt-[calc(1rem+var(--safe-area-top))] pb-[calc(1rem+var(--safe-area-bottom))] shadow-lg md:h-full md:min-h-[calc(100dvh-356px)] md:max-w-[419px] md:rounded-3xl md:p-6">
            {children}
          </div>
        </div>
      </VerificationLeaveGuard>
    </ClientAuthFeatureShell>
  );
}
