"use client";

/**
 * Polls `GET /users/{uuid}` while a level-1 submission is under review, so the
 * panel notices the level flipping to ONE without a reload.
 *
 * Renders nothing. Uses the same query key as `useProfileUser`, so React Query
 * merges this observer with every header/dashboard/guard consumer: the smallest
 * `refetchInterval` wins and all of them update from the one request. Part of
 * the client-side interim described in `use-kyc-level-one-status.ts`.
 */
import { useEffect, useState } from "react";

import {
  getApiRouterTypeUSERGetUserQueryKey,
  useApiRouterTypeUSERGetUser,
  type KYCLevelType,
} from "@nargold/data";

import { useAuthStore } from "@/lib/auth";

import { isLevelOneApproved, useKycLevelOneStatus } from "./use-kyc-level-one-status";

const POLL_INTERVAL_MS = 15_000;
/**
 * A review that never lands would otherwise be polled for as long as the tab
 * stays open. After this the poll stops; the store still says "pending", so
 * the next navigation (or reload) restarts the clock.
 */
const POLL_TIMEOUT_MS = 10 * 60_000;

/**
 * The slice of the React Query `Query` object the interval reads. Spelling out
 * the whole generic would pin this file to the generated hook's internals.
 */
type PolledUserQuery = {
  state: { data?: { data?: { kyc_level_type?: KYCLevelType } } };
};

export function KycLevelOnePoller() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { isPending, userUuid, queuedAt } = useKycLevelOneStatus();

  // Keyed by the marker's timestamp so a fresh submission gets a fresh clock
  // without a synchronous reset in an effect.
  const [expiredForQueuedAt, setExpiredForQueuedAt] = useState<number | null>(null);
  const pollExpired = expiredForQueuedAt !== null && expiredForQueuedAt === queuedAt;

  const enabled = isAuthenticated && isPending && userUuid !== "" && !pollExpired;

  // The interval is decided from the cached response, so the poll that brings
  // back the flipped level is also the one that stops the polling.
  useApiRouterTypeUSERGetUser(userUuid, {
    query: {
      queryKey: getApiRouterTypeUSERGetUserQueryKey(userUuid),
      enabled,
      refetchInterval: enabled
        ? (query: PolledUserQuery) =>
            isLevelOneApproved(query.state.data?.data?.kyc_level_type) ? false : POLL_INTERVAL_MS
        : false,
      refetchIntervalInBackground: false,
    },
  });

  useEffect(() => {
    if (!enabled) return;
    const timer = setTimeout(() => setExpiredForQueuedAt(queuedAt), POLL_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [enabled, queuedAt]);

  return null;
}
