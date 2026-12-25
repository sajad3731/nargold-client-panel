/**
 * Profile Layout
 * Server shell — auth/feature guards and back button are client islands.
 */

import React from "react";

import { ClientAuthFeatureShell } from "@/components/auth";

import { ProfileBackButton } from "./_components/profile-back-button";
import { ProfileMain } from "./_components/profile-main";

interface ProfileLayoutProps {
  children: React.ReactNode;
}

export default function ProfileLayout({ children }: ProfileLayoutProps) {
  return (
    <ClientAuthFeatureShell feature="PROFILE">
      <div className="mx-auto px-4 pt-4 pb-8 md:pt-4 lg:max-w-fit" dir="rtl">
        <ProfileBackButton />

        <ProfileMain>{children}</ProfileMain>
      </div>
    </ClientAuthFeatureShell>
  );
}
