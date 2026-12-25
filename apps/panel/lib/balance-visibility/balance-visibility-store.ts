"use client";

/**
 * Balance Visibility Store
 * Shared "hide amounts" toggle (eye icon) for the header assets popover and
 * the wallet total balance card. Persisted per browser tab in sessionStorage.
 *
 * `skipHydration` keeps the first client render equal to the server render
 * (amounts visible); `useBalanceHidden` rehydrates after mount.
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface BalanceVisibilityState {
  isHidden: boolean;
  toggle: () => void;
  setHidden: (isHidden: boolean) => void;
}

export const useBalanceVisibilityStore = create<BalanceVisibilityState>()(
  persist(
    (set) => ({
      isHidden: false,
      toggle: () => set((state) => ({ isHidden: !state.isHidden })),
      setHidden: (isHidden) => set({ isHidden }),
    }),
    {
      name: "nargold-balance-hidden",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ isHidden: state.isHidden }),
      skipHydration: true,
    },
  ),
);
