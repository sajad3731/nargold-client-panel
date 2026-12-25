"use client";

/**
 * Single source of truth for the user's level-1 KYC state.
 *
 * ┌─ BACKEND SWAP ─────────────────────────────────────────────────────────────┐
 * │ Today `GetUserOutputDTOV1` has no level-1 review status: while a level-1    │
 * │ submission is under review the user stays `kyc_level_type: BASIC`, exactly  │
 * │ like a user who never submitted. The only signal is the `queued: true` in   │
 * │ the `POST /users/{uuid}/kyc/first` response, which this module persists     │
 * │ client-side (`level-one-pending-store.ts`) and reconciles by polling the    │
 * │ user query (`kyc-level-one-poller.tsx`) until the level flips.             │
 * │                                                                             │
 * │ When `GetUserOutputDTOV1` gains a level-1 status field:                     │
 * │   1. change ONLY the `pending` derivation below to read that field;         │
 * │   2. delete `level-one-pending-store.ts`, `use-rehydrate-level-one-pending` │
 * │      and `kyc-level-one-poller.tsx` (and its mount in `providers.tsx`);     │
 * │   3. delete the `markQueued(...)` call in `verification/level1/info`.       │
 * │ Every CTA, guard and page reads `status` from here, so nothing else moves. │
 * └─────────────────────────────────────────────────────────────────────────────┘
 */
import { useEffect } from "react";

import { KYCLevelType } from "@nargold/data";

import { useProfileUser } from "@/components/profile/use-profile-user";

import { selectIsQueuedFor, useLevelOnePendingStore } from "./level-one-pending-store";
import { useRehydrateLevelOnePending } from "./use-rehydrate-level-one-pending";

export type KycLevelOneStatus = "loading" | "none" | "pending" | "approved";

/** Where every "under review" CTA points. */
export const LEVEL_ONE_RESULT_PENDING_HREF = "/verification/level1/result?status=pending";

/**
 * Level 1 is cleared by ONE and by every level above it — the levels are
 * ordered. Exhaustive so a new level fails the build instead of silently
 * reading as "not approved".
 */
export function isLevelOneApproved(kycLevel: KYCLevelType | undefined): boolean {
  switch (kycLevel) {
    case KYCLevelType.ONE:
    case KYCLevelType.TWO:
    case KYCLevelType.VIP:
      return true;
    case KYCLevelType.ZEROTH:
    case KYCLevelType.BASIC:
    case undefined:
      return false;
  }
}

export function useKycLevelOneStatus() {
  const profile = useProfileUser();
  const { userUuid, kycLevel, isLoading } = profile;

  useRehydrateLevelOnePending();
  const hydrated = useLevelOnePendingStore((s) => s.hasHydrated);
  const queuedAt = useLevelOnePendingStore((s) => s.queuedAt);
  const isQueuedForUser = useLevelOnePendingStore((s) => selectIsQueuedFor(s, userUuid));
  const clear = useLevelOnePendingStore((s) => s.clear);

  const isApproved = isLevelOneApproved(kycLevel);
  // A user query that errors (offline, 5xx) still has a BASIC default level, so
  // the store keeps the "pending" answer alive until the poll can confirm.
  const isPending = !isApproved && kycLevel === KYCLevelType.BASIC && isQueuedForUser;

  let status: KycLevelOneStatus;
  if (isLoading || !hydrated) status = "loading";
  else if (isApproved) status = "approved";
  else if (isPending) status = "pending";
  else status = "none";

  // The review is over once the level moves; drop the marker so a later
  // account on this device (or a TTL race) can never resurrect it.
  useEffect(() => {
    if (isApproved && hydrated && isQueuedForUser) clear();
  }, [isApproved, hydrated, isQueuedForUser, clear]);

  return {
    ...profile,
    status,
    isPending,
    isApproved,
    hydrated,
    /** Submission time of the live marker, for the poller's give-up clock. */
    queuedAt,
    resultHref: LEVEL_ONE_RESULT_PENDING_HREF,
  };
}
