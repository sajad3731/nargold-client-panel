"use client";

/**
 * Level-1 KYC "pending review" store (client-side interim).
 *
 * The backend has no persisted level-1 review status: `POST /users/{uuid}/kyc/first`
 * only answers `{ queued: true }`, and `GET /users/{uuid}` keeps
 * `kyc_level_type: BASIC` while the review is open — indistinguishable from
 * never having submitted. This store remembers the `queued` answer per user
 * uuid so the panel can show "under review" until the level flips.
 *
 * Read it only through `useKycLevelOneStatus`; nothing else should derive
 * state from here. When the backend exposes a real status field, delete this
 * file (see the header of `use-kyc-level-one-status.ts`).
 *
 * `skipHydration` keeps the first client render equal to the server render;
 * `useRehydrateLevelOnePending` rehydrates after mount and `hasHydrated`
 * tells consumers when the persisted value is actually known.
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * The API cannot express a level-1 rejection (the level simply stays BASIC),
 * so a pending marker older than this is treated as not pending and the
 * "start verification" CTA reopens, letting the user resubmit.
 */
export const PENDING_TTL_MS = 24 * 60 * 60 * 1000;

interface LevelOnePendingState {
  /** User uuid the queued submission belongs to; null = nothing queued. */
  queuedFor: string | null;
  /** `Date.now()` at submission time, for the TTL. */
  queuedAt: number | null;
  /** True once the persisted value has been read back from localStorage. */
  hasHydrated: boolean;
  markQueued: (userUuid: string) => void;
  clear: () => void;
  setHasHydrated: (value: boolean) => void;
}

export const useLevelOnePendingStore = create<LevelOnePendingState>()(
  persist(
    (set) => ({
      queuedFor: null,
      queuedAt: null,
      hasHydrated: false,
      markQueued: (userUuid) => set({ queuedFor: userUuid, queuedAt: Date.now() }),
      clear: () => set({ queuedFor: null, queuedAt: null }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "nargold-kyc-l1-pending",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ queuedFor: state.queuedFor, queuedAt: state.queuedAt }),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

/**
 * Whether the store holds a live (non-expired) queued marker for `userUuid`.
 * Lives here, outside any component, because the TTL check reads the clock.
 */
export function selectIsQueuedFor(
  state: Pick<LevelOnePendingState, "queuedFor" | "queuedAt">,
  userUuid: string,
): boolean {
  if (userUuid === "" || state.queuedFor !== userUuid || state.queuedAt === null) return false;
  return Date.now() - state.queuedAt < PENDING_TTL_MS;
}
