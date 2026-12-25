/**
 * Level 2 Verification Layout
 * Gates the level 2 flow based on the user's KYC level and the assess status
 * of the national card / consent document. See VerificationGuard for the rules.
 */

import React from "react";

import { ClientVerificationShell } from "@/components/auth";

export default function VerificationLevel2Layout({ children }: { children: React.ReactNode }) {
  return <ClientVerificationShell level={2}>{children}</ClientVerificationShell>;
}
