"use client";

import { useEffect } from "react";

import { useLevelOnePendingStore } from "./level-one-pending-store";

/**
 * Reads the persisted level-1 pending marker back from localStorage after
 * mount. Idempotent: every consumer of `useKycLevelOneStatus` calls it, and
 * only the first call actually rehydrates. Mirrors `useBalanceHidden`.
 */
export function useRehydrateLevelOnePending() {
  useEffect(() => {
    if (!useLevelOnePendingStore.persist.hasHydrated()) {
      void useLevelOnePendingStore.persist.rehydrate();
    }
  }, []);
}
