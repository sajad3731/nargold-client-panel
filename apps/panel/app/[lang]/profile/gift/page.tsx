"use client";

import React from "react";

import { FeatureGuard } from "@/components/features";
import { KycRequiredSheet } from "@/components/kyc-required-sheet";
import { useProfileUser } from "@/components/profile";

import { GiftClaimCard } from "./_components/gift-claim-card";
import { GiftHistory } from "./_components/gift-history";
import { GiftTopBar } from "./_components/gift-top-bar";

export default function ProfileGiftPage() {
  // profile/layout.tsx guards the parent PROFILE key.
  const { hasKycLevelOne, isLoading } = useProfileUser();
  // Claiming credits a wallet, so it needs an identified user: level 1 or
  // above. ZEROTH/BASIC get the verification gate instead of the form.
  const requiresKyc = !isLoading && !hasKycLevelOne;

  return (
    <FeatureGuard feature="PROFILE_GIFT">
      <div className="mx-auto flex w-full flex-col gap-4 lg:w-[686px]" dir="rtl">
        <GiftTopBar />
        <GiftClaimCard disabled={requiresKyc} />
        <GiftHistory />
      </div>

      <KycRequiredSheet open={requiresKyc} />
    </FeatureGuard>
  );
}
