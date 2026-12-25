"use client";

import type { ComponentProps } from "react";

import { useCaptureReferral, useSignupUrl } from "@/lib/hooks/use-referral-code";

type SignupLinkProps = Omit<ComponentProps<"a">, "href"> & {
  /** Panel path, e.g. `/signup`. */
  path?: string;
};

/**
 * Link to the panel sign-up that carries the stored referral code as `?ref=`.
 * A plain anchor: the panel is another origin, so there is nothing to prefetch.
 */
export function SignupLink({ path, children, ...props }: SignupLinkProps) {
  return (
    <a href={useSignupUrl(path)} {...props}>
      {children}
    </a>
  );
}

/** Mounted once in the layout so every landing page captures `?ref=`. */
export function ReferralCapture() {
  useCaptureReferral();
  return null;
}
