"use client";

import { useEffect } from "react";

import { useBalanceVisibilityStore } from "./balance-visibility-store";

/** Shared hide/show state for user amounts, restored from sessionStorage after mount. */
export function useBalanceHidden() {
  const isHidden = useBalanceVisibilityStore((s) => s.isHidden);
  const toggle = useBalanceVisibilityStore((s) => s.toggle);

  useEffect(() => {
    if (!useBalanceVisibilityStore.persist.hasHydrated()) {
      void useBalanceVisibilityStore.persist.rehydrate();
    }
  }, []);

  return { isHidden, toggle };
}
