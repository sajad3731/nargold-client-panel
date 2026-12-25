"use client";

import React, {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";

import { isFiatDepositSelectorRoute } from "./constants";
import { FiatDepositMethodModal } from "./fiat-deposit-method-modal";

interface FiatDepositMethodModalContextValue {
  open: () => void;
  close: () => void;
  isOpen: boolean;
}

const FiatDepositMethodModalContext = createContext<FiatDepositMethodModalContextValue | null>(
  null,
);

/**
 * `usePathname()` is URL data, and this provider wraps `{children}` for the whole
 * panel — reading the pathname here would suspend every route whose path isn't
 * known at prerender time (the `[uuid]` routes) and leave the shell empty.
 *
 * The pathname only drives post-mount behaviour (auto-open on the selector route,
 * auto-close on leaving it, and redirect-on-close), never the context value, so the
 * read lives in this leaf behind `<Suspense>`, beside `{children}` rather than
 * around them.
 *
 * Only leaving the selector route closes: other routes open the modal themselves.
 */
function FiatDepositRouteSync({
  pathnameRef,
  onSelectorRoute,
  onLeaveSelectorRoute,
}: {
  pathnameRef: React.RefObject<string>;
  onSelectorRoute: () => void;
  onLeaveSelectorRoute: () => void;
}) {
  const pathname = usePathname() ?? "";
  useEffect(() => {
    const wasSelectorRoute = isFiatDepositSelectorRoute(pathnameRef.current);
    pathnameRef.current = pathname;
    if (isFiatDepositSelectorRoute(pathname)) {
      onSelectorRoute();
    } else if (wasSelectorRoute) {
      onLeaveSelectorRoute();
    }
  }, [pathname, pathnameRef, onSelectorRoute, onLeaveSelectorRoute]);
  return null;
}

export function FiatDepositMethodProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const pathnameRef = useRef("");

  const openModal = useCallback(() => {
    setOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setOpen(false);
  }, []);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      setOpen(next);
      if (!next && isFiatDepositSelectorRoute(pathnameRef.current)) {
        router.replace("/wallet");
      }
    },
    [router],
  );

  const value = useMemo(
    () => ({
      open: openModal,
      close: closeModal,
      isOpen: open,
    }),
    [open, openModal, closeModal],
  );

  return (
    <FiatDepositMethodModalContext.Provider value={value}>
      <Suspense fallback={null}>
        <FiatDepositRouteSync
          pathnameRef={pathnameRef}
          onSelectorRoute={openModal}
          onLeaveSelectorRoute={closeModal}
        />
      </Suspense>
      {children}
      <FiatDepositMethodModal open={open} onOpenChange={handleOpenChange} />
    </FiatDepositMethodModalContext.Provider>
  );
}

export function useFiatDepositMethodModal(): FiatDepositMethodModalContextValue {
  const context = useContext(FiatDepositMethodModalContext);
  if (!context) {
    throw new Error("useFiatDepositMethodModal must be used within FiatDepositMethodProvider");
  }
  return context;
}
