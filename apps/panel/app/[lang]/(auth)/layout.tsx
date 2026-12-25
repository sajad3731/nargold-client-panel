/**
 * Auth Layout
 * Server shell for authentication pages. Guest protection + deferred banner
 * are client islands; the HTML chrome streams from the server.
 */

import React from "react";

import { ClientGuestShell } from "@/components/auth";

import { AuthBannerLazy } from "./_components/auth-banner-lazy";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <ClientGuestShell>
      {/* Top margin clears the fixed guest header (which has no spacer) and, on iOS, the status-bar inset it absorbs. */}
      <div className="mx-auto mt-[calc(3.5rem+var(--header-safe-top))] flex max-w-[1040px] flex-row-reverse gap-6 lg:mt-36">
        <AuthBannerLazy />
        <div className="w-full rounded-3xl bg-background p-4 lg:w-1/2 lg:p-6 lg:shadow-card-md">
          {children}
        </div>
      </div>
    </ClientGuestShell>
  );
}
