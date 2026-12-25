"use client";

/**
 * Client Providers Wrapper
 * Wraps client-side providers that need to be in a client component.
 * On mount: registers access token getter, 401 handler (route-aware logout +
 * redirect to signin), and initializes auth from localStorage.
 *
 * The QueryClient is built by `createPanelQueryClient`, which wires the global
 * TOAST handling (QueryCache/MutationCache `onError`, dispatching on
 * `display_type`). Locale is read lazily from the pathname because this provider
 * mounts in the root layout, above the i18n `LanguageProvider`.
 */
import React, { Suspense, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { QueryClientProvider } from "@tanstack/react-query";

import { setAccessTokenGetter, setOnUnauthorized } from "@nargold/data";
import { defaultLocale, type Locale } from "@nargold/i18n";
import { UIKitProvider, useIsClient } from "@nargold/uikit";

import { FiatDepositMethodProvider } from "@/components/fiat-deposit-method";
import { RouteProgressBar } from "@/components/navigation/route-progress-bar";
import { PasskeyNudge } from "@/components/passkey/passkey-nudge";
import { createPanelQueryClient } from "@/lib/api/query-client";
import { isAuthRoute, localeFromPathname } from "@/lib/api/routes";
import { mobileBridge, useAuthStore } from "@/lib/auth";
import { BackStackProvider } from "@/lib/back-stack";
import { KycLevelOnePoller, useLevelOnePendingStore } from "@/lib/kyc";
import { purgeServiceWorkerCaches } from "@/lib/pwa/use-service-worker";

import { PwaProvider } from "./pwa-provider";

const SupportModal = dynamic(() =>
  import("./support-modal").then((m) => ({ default: m.SupportModal })),
);

/**
 * `next/dynamic` with `ssr: false` throws Next's no-SSR bailout during server
 * render. Anywhere below a route segment that is fine, but `Providers` mounts in
 * the root layout — above every instant-validation boundary — so with
 * `cacheComponents`/`partialPrefetching` the throw escapes and dev reports
 * "An error occurred while attempting to validate instant UI" (E1118).
 *
 * Gating on mount keeps the component just as client-only (server renders
 * nothing, first client render matches, chunk still lazy) without throwing.
 */
function ClientOnly({ children }: { children: React.ReactNode }) {
  const mounted = useIsClient();
  return mounted ? <>{children}</> : null;
}

/**
 * Registered at module scope, not in an effect.
 *
 * React runs child effects before parent effects, so any query mounted below
 * `Providers` (e.g. the dashboard's BannerPrefetch) would dispatch its first
 * fetch *before* a mount-time `setAccessTokenGetter` had run — sending it
 * without the Bearer header and taking a 401. Registering on import happens
 * before any render, and the getter only closes over `mobileBridge`, so there
 * is nothing render-scoped to wait for. `setOnUnauthorized` still needs the
 * router and stays in the effect below. Guarded on `window` because this
 * module is also evaluated on the server, where the getter reads localStorage.
 */
if (typeof window !== "undefined") {
  setAccessTokenGetter(async () => {
    const tokens = await mobileBridge.getTokens();
    return tokens?.accessToken ?? null;
  });
}

interface ProvidersProps {
  children: React.ReactNode;
  direction: "ltr" | "rtl";
}

/**
 * `usePathname()` is URL data. Reading it directly in `Providers` — which mounts
 * in the root layout above every route — suspends the whole panel shell on routes
 * whose pathname isn't known at prerender time (the `[uuid]` routes), so nothing
 * prerenders. The locale is only read lazily, on query/mutation error via
 * `getLocale()`, which always runs after mount, so the read is pushed down here
 * behind `<Suspense>` and mirrored into the ref.
 *
 * On concrete routes the hook resolves during prerendering and the boundary is a
 * no-op, so this costs nothing for the statically prerendered routes.
 */
function LocaleSync({ localeRef }: { localeRef: React.RefObject<Locale> }) {
  const pathname = usePathname();
  useEffect(() => {
    localeRef.current = localeFromPathname(pathname);
  }, [pathname, localeRef]);
  return null;
}

export function Providers({ children, direction }: ProvidersProps) {
  const router = useRouter();
  const initializeAuth = useAuthStore((s) => s.initializeAuth);

  const localeRef = useRef<Locale>(defaultLocale);

  // eslint-disable-next-line react-hooks/refs -- the getter runs when a request fails, never during render
  const [queryClient] = useState(() => createPanelQueryClient(() => localeRef.current));

  useEffect(() => {
    setOnUnauthorized(() => {
      if (isAuthRoute(window.location.pathname)) return;
      useAuthStore.getState().logout();
      router.replace("/signin");
    });
    void initializeAuth();
  }, [initializeAuth, router]);

  // Purge every cached response on logout.
  //
  // `logout()` clears tokens, but this QueryClient is created once for the life
  // of the mount and `router.replace('/signin')` is a client-side navigation —
  // so without this the cache survives, and the next person to sign in on the
  // same device can see the previous user's balances and bank cards rendered
  // from cache before the first refetch resolves. On a shared phone that is a
  // data leak, not a stale-UI nit.
  //
  // Subscribing to the store (rather than putting this inside `logout()`) keeps
  // `lib/auth` free of a QueryClient dependency and also covers the 401-driven
  // logout path above.
  useEffect(() => {
    return useAuthStore.subscribe((state, prevState) => {
      if (!prevState.isAuthenticated || state.isAuthenticated) return;
      queryClient.clear();
      // The level-1 "under review" marker is per-user state on a shared device;
      // drop it with the rest of the user-scoped cache.
      useLevelOnePendingStore.getState().clear();
      // Only caches that could hold user-scoped bytes; hashed static assets are
      // not user data and dropping them would just cost the next user a reload.
      purgeServiceWorkerCaches(["nargold-images"]);
    });
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <UIKitProvider direction={direction}>
        <Suspense fallback={null}>
          <LocaleSync localeRef={localeRef} />
        </Suspense>
        <Suspense fallback={null}>
          <RouteProgressBar />
        </Suspense>
        <PwaProvider />
        <Suspense fallback={null}>
          <PasskeyNudge />
        </Suspense>
        <BackStackProvider>
          <FiatDepositMethodProvider>
            <Suspense fallback={null}>
              <ClientOnly>
                <SupportModal />
              </ClientOnly>
            </Suspense>
            <Suspense fallback={null}>
              <KycLevelOnePoller />
            </Suspense>
            {children}
          </FiatDepositMethodProvider>
        </BackStackProvider>
      </UIKitProvider>
    </QueryClientProvider>
  );
}
