"use client";

/**
 * DrawerOrModal
 * - Mobile (< sm): renders as Drawer (bottom sheet)
 * - Desktop (sm+): renders as Dialog (modal)
 *
 * Important: do not start as Dialog then flip to Drawer after mount — that
 * remounts Radix surfaces and can fire onOpenChange(false), which some
 * callers turn into router.push(pathname) and an RSC refetch loop.
 */
import React, { useEffect, useState } from "react";

import {
  cn,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@nargold/uikit";

const SM_BREAKPOINT = 640;

interface DrawerOrModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  /** Keep `title` as the accessible name but don't draw the header (content shows its own). */
  hideTitle?: boolean;
  /** Content shared by both drawer and modal */
  children: React.ReactNode;
  /** Optional class for drawer content wrapper */
  drawerContentClassName?: string;
  /** Optional class for dialog content */
  dialogContentClassName?: string;
  /** When false, overlay click, escape, and swipe cannot close the surface */
  dismissible?: boolean;
  /** Show the dialog close button (desktop). Defaults to match `dismissible` */
  showCloseButton?: boolean;
  /** Radix focus hooks, forwarded to whichever surface renders */
  onOpenAutoFocus?: (event: Event) => void;
  onCloseAutoFocus?: (event: Event) => void;
}

export function DrawerOrModal({
  open,
  onOpenChange,
  title,
  hideTitle = false,
  children,
  drawerContentClassName,
  dialogContentClassName,
  dismissible = true,
  showCloseButton,
  onOpenAutoFocus,
  onCloseAutoFocus,
}: DrawerOrModalProps) {
  const [isMobile, setIsMobile] = useState<boolean | null>(null);
  const canDismiss = dismissible;
  const showDialogClose = showCloseButton ?? canDismiss;
  const hasTitle = Boolean(title) && !hideTitle;

  const handleOpenChange = (next: boolean) => {
    if (!canDismiss && !next) return;
    onOpenChange(next);
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia(`(max-width: ${SM_BREAKPOINT - 1}px)`);
    const check = () => setIsMobile(mediaQuery.matches);
    check();
    mediaQuery.addEventListener("change", check);
    return () => mediaQuery.removeEventListener("change", check);
  }, []);

  // Wait until viewport is known so we never mount Dialog then swap to Drawer.
  if (isMobile === null) {
    return null;
  }

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={handleOpenChange} dismissible={canDismiss}>
        <DrawerContent
          className="max-h-[85vh]"
          onOpenAutoFocus={onOpenAutoFocus}
          onCloseAutoFocus={onCloseAutoFocus}
        >
          <DrawerHeader className={hasTitle ? undefined : "sr-only"}>
            <DrawerTitle className={hasTitle ? "text-right" : undefined}>
              {title ?? "Dialog"}
            </DrawerTitle>
          </DrawerHeader>
          <div className={cn("flex-1 overflow-y-auto px-4 pb-4", drawerContentClassName)}>
            {children}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn(
          "max-w-lg bg-background",
          !showDialogClose && "[&>button]:hidden",
          dialogContentClassName,
        )}
        onInteractOutside={canDismiss ? undefined : (event) => event.preventDefault()}
        onEscapeKeyDown={canDismiss ? undefined : (event) => event.preventDefault()}
        onOpenAutoFocus={onOpenAutoFocus}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader className={hasTitle ? undefined : "sr-only"}>
          <DialogTitle className={hasTitle ? "text-right" : undefined}>
            {title ?? "Dialog"}
          </DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
