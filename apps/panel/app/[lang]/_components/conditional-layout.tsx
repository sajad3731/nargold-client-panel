"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { useAuthStore } from "@/lib/auth";

import { AppHeader } from "./app-header";
import { AppHeaderAuthorized } from "./app-header-authorized";
import { VpnAlert } from "./vpn-alert";

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

const MOBILE_BREAKPOINT = 640;

/**
 * Route segments whose pages render their own in-page header on mobile
 * (back button, title, etc.). The global mobile app bar is hidden for these
 * to avoid stacking two headers.
 *
 * To extend for a new flow, just append its top-level segment (e.g. '/transfer').
 */
const MOBILE_HEADERLESS_SEGMENTS = [
  "/profile",
  "/deposit",
  "/withdraw",
  "/history",
  "/trade/",
] as const;

/** Auth routes use the unauthorized header (signin, signup, forgot-password). */
function isAuthRoute(pathname: string) {
  return (
    pathname.includes("/signin") ||
    pathname.includes("/signup") ||
    pathname.includes("/forgot-password") ||
    pathname.includes("/password-change/result")
  );
}

function isMobileHeaderlessRoute(pathname: string) {
  return (
    MOBILE_HEADERLESS_SEGMENTS.some((segment) => pathname.includes(segment)) ||
    pathname.includes("redeem") ||
    pathname.includes("referral") ||
    pathname.includes("campaigns")
  );
}

/**
 * Renders header only when auth is ready and not in verification / mobile
 * headerless flows. Until auth is ready, guards own the loading UI — no header.
 * - Auth routes (signin, signup, forgot-password): unauthorized AppHeader.
 * - Other routes (e.g. dashboard): authorized AppHeaderAuthorized.
 * The VPN warning (`VpnAlert`) is a sheet/dialog, so it is mounted once on every
 * route, independent of the header.
 */
export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  return (
    <>
      <Suspense fallback={null}>
        <ConditionalHeader />
      </Suspense>
      {children}
      <VpnAlert />
    </>
  );
}

/**
 * The header is the only part that depends on the pathname, so the `usePathname()`
 * read is isolated here and wrapped in `<Suspense>` by the caller. Keeping
 * `{children}` outside that boundary means the page content still prerenders into
 * the static shell on routes whose path isn't known at build time (`[uuid]`);
 * only the header streams. On concrete routes the hook resolves during
 * prerendering and the boundary is a no-op.
 *
 * The header was already gated behind `authReady` (client state), so it never
 * appeared in the first paint anyway.
 */
function ConditionalHeader() {
  const pathname = usePathname() ?? "";
  const [isMobile, setIsMobile] = useState(false);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const isLoading = useAuthStore((s) => s.isLoading);
  const authReady = isInitialized && !isLoading;

  useEffect(() => {
    const check = () =>
      setIsMobile(typeof window !== "undefined" && window.innerWidth < MOBILE_BREAKPOINT);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const isVerificationRoute = pathname.includes("/verification/");
  const useAuthorizedHeader = !isAuthRoute(pathname);
  const isHeaderlessOnMobile = isMobileHeaderlessRoute(pathname);
  const hideHeaderOnMobileFlow = isMobile && isHeaderlessOnMobile;

  const showHeader = authReady && !isVerificationRoute && !hideHeaderOnMobileFlow;

  if (showHeader) {
    return useAuthorizedHeader ? <AppHeaderAuthorized /> : <AppHeader />;
  }

  // Header-less mobile flows draw their own in-page top bar in normal flow, which
  // would otherwise start under the iOS status bar. Stand in for the header's
  // spacer with the bare inset (0px off iOS, and while the offline banner covers
  // it). Keyed on the path rather than `isMobile` so it is in the first paint;
  // `sm:hidden` mirrors MOBILE_BREAKPOINT. Verification pads its own layout.
  return isHeaderlessOnMobile && !isVerificationRoute ? (
    <div className="h-(--header-safe-top) sm:hidden" aria-hidden />
  ) : null;
}
