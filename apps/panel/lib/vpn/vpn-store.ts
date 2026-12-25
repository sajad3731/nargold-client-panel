"use client";

/**
 * VPN Store
 * Holds the result of the client-side VPN heuristic (`detectVpn`) and how the
 * user has answered the warning for this tab:
 * - `dismissed`: they confirmed it ("got it"). Persisted to sessionStorage, so
 *   it survives a reload and resets in a new tab.
 * - `closed`: they closed it without confirming (overlay, swipe, Escape). In
 *   memory only, so the warning stays away while they move around the panel
 *   but comes back on the next load.
 * The detection result is always re-derived.
 *
 * `skipHydration` keeps the first client render equal to the server render
 * (no warning); `useVpnStatus` rehydrates after mount.
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { detectVpn } from "./detect-vpn";

export type VpnStatus = "idle" | "checking" | "vpn" | "clear";

interface VpnState {
  status: VpnStatus;
  /** Epoch ms of the last completed check, or `null` before the first one. */
  checkedAt: number | null;
  dismissed: boolean;
  closed: boolean;
  /**
   * Run the heuristic. Dedupes an in-flight check and skips when the last one
   * is younger than `MIN_CHECK_INTERVAL_MS`, unless `force` is set.
   */
  check: (options?: { force?: boolean }) => Promise<void>;
  /** Confirm the warning: hidden for the rest of this tab's session. */
  dismiss: () => void;
  /** Close the warning for this page load only. */
  close: () => void;
}

const MIN_CHECK_INTERVAL_MS = 60_000;

let inFlight: Promise<void> | null = null;

export const useVpnStore = create<VpnState>()(
  persist(
    (set, get) => ({
      status: "idle",
      checkedAt: null,
      dismissed: false,
      closed: false,
      check: (options) => {
        if (inFlight) return inFlight;
        const { checkedAt } = get();
        const force = options?.force === true;
        if (!force && checkedAt !== null && Date.now() - checkedAt < MIN_CHECK_INTERVAL_MS) {
          return Promise.resolve();
        }
        // Only the first check shows as "checking": a re-check keeps the last
        // result so a visible banner does not blink off and back on.
        if (checkedAt === null) set({ status: "checking" });
        inFlight = detectVpn()
          // `detectVpn` never throws, but keep the store honest if that changes.
          .catch(() => false)
          .then((isVpn) => {
            set({ status: isVpn ? "vpn" : "clear", checkedAt: Date.now() });
          })
          .finally(() => {
            inFlight = null;
          });
        return inFlight;
      },
      dismiss: () => set({ dismissed: true }),
      close: () => set({ closed: true }),
    }),
    {
      name: "nargold-vpn-dismissed",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ dismissed: state.dismissed }),
      skipHydration: true,
    },
  ),
);
