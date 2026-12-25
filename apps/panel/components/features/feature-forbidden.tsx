"use client";

/**
 * Feature Forbidden View
 * Rendered in place by `FeatureGuard` when a route's feature is HIDDEN or
 * DISABLED (no redirect; the URL is preserved). Layout mirrors `not-found.tsx`.
 * Strings live in the `panel` i18n namespace; they are read via direct JSON
 * imports because the panel mounts no `LanguageProvider` (same approach as
 * `lib/api/generic-message.ts`).
 */
import React from "react";
import Image from "next/image";

import type { FeatureState } from "@/lib/features";

interface FeatureForbiddenProps {
  /** State of the blocked feature; `name` is the API's localized display name. */
  state: FeatureState;
}

export function FeatureForbidden(_props: FeatureForbiddenProps) {
  // TODO(feature-toggle-name): confirm backend localizes the feature `name`
  // for en; otherwise add a client-side Record<FeatureKey, name> fallback in
  // i18n. Until then the name is rendered verbatim in both locales.
  // const featureName = state.name ?? dict.genericFeatureName;

  // The description template uses the dictionary's `{{placeholder}}` syntax.
  // Interpolate by splitting so the (possibly Persian) name can be wrapped in
  // <bdi> — direction-safe in both RTL and LTR sentences.
  // const [before = "", after = ""] = dict.description.split("{{feature}}");

  return (
    <div className="m-auto flex h-dvh w-screen items-center justify-center">
      <div className="mx-auto flex w-full max-w-[1072px] flex-col-reverse items-center justify-center gap-y-10 p-6 lg:flex-row lg:justify-between lg:px-4">
        <div className="flex flex-col items-center lg:block">
          <div className="text-3xl font-bold text-foreground">به‌زودی بازمی‌گردد...</div>
          <div className="mt-4 text-center text-sm font-medium text-foreground lg:max-w-[392px] lg:text-start">
            برای بهبود عملکرد و تجربه استفاده، این قابلیت موقتاً از دسترس خارج شده است و به‌زودی
            دوباره فعال خواهد شد.
          </div>
        </div>

        <Image
          src="/assets/images/errors/feature-disabled.png"
          width={440}
          height={280}
          className="w-[440px]"
          alt="feature-disabled-image"
        />
      </div>
    </div>
  );
}
