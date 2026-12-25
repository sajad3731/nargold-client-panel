"use client";

import { useEffect, useSyncExternalStore } from "react";

import { panelUrl } from "@/lib/utils/panel-links";
import {
  captureReferralFromUrl,
  readReferralCode,
  REFERRAL_CHANGE_EVENT,
  withReferral,
} from "@/lib/utils/referral";

function subscribe(onChange: () => void): () => void {
  window.addEventListener(REFERRAL_CHANGE_EVENT, onChange);
  // Another tab (or the panel, after a sign-up) may have changed the cookie.
  window.addEventListener("focus", onChange);
  return () => {
    window.removeEventListener(REFERRAL_CHANGE_EVENT, onChange);
    window.removeEventListener("focus", onChange);
  };
}

function getServerSnapshot(): null {
  return null;
}

/** Server snapshot is `null`: links render bare, then gain the code on hydrate. */
export function useReferralCode(): string | null {
  return useSyncExternalStore(subscribe, readReferralCode, getServerSnapshot);
}

/** Absolute panel sign-up URL, carrying the stored referral code if any. */
export function useSignupUrl(path = "/signup"): string {
  return withReferral(panelUrl(path), useReferralCode());
}

/** Saves `?ref=` / `?referral=` from the landing URL on first load of any page. */
export function useCaptureReferral(): void {
  useEffect(() => {
    captureReferralFromUrl();
  }, []);
}
