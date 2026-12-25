/**
 * Level 1 Verification Layout
 * Gates the level 1 flow: only BASIC users may enter, everyone else is
 * redirected to /profile/info.
 */

import React from "react";

import { ClientVerificationShell } from "@/components/auth";

export default function VerificationLevel1Layout({ children }: { children: React.ReactNode }) {
  return (
    <ClientVerificationShell level={1} feature="VERIFICATION_ONE">
      {children}
    </ClientVerificationShell>
  );
}
