"use client";

import dynamic from "next/dynamic";

const AuthBanner = dynamic(
  () =>
    import("./auth-banner").then((m) => ({
      default: m.AuthBanner,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="hidden animate-pulse rounded-2xl bg-muted lg:block lg:min-h-[568px] lg:w-full lg:max-w-[597px]" />
    ),
  },
);

/** Deferred banner island — keeps next/dynamic out of the Server auth layout. */
export function AuthBannerLazy() {
  return <AuthBanner />;
}
