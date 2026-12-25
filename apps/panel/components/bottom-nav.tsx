"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn, CustomHomeIcon, CustomWalletIcon, Trade2Icon } from "@nargold/uikit";

import { useInteractionPrefetch } from "@/lib/navigation/prefetch";

/**
 * Mobile-only bottom navigation, shown solely on the four primary routes
 * (dashboard, markets, trade, wallet). Desktop uses the top nav in
 * AppHeaderAuthorized, so this is hidden on `lg`.
 *
 * Active tab: icon turns orange-500 and its label slides into view beneath the
 * icon (height + translate transition). Inactive tabs render the icon only.
 */

/**
 * Strip a leading locale segment so route matching works for both the default
 * locale (rewritten, no prefix → `/wallet`) and non-default locales
 * (redirected, prefixed → `/en/wallet`).
 */
function stripLocale(pathname: string): string {
  const stripped = pathname.replace(/^\/(en|fa)(?=\/|$)/, "");
  return stripped === "" ? "/" : stripped;
}

function isActive(path: string, href: string): boolean {
  if (href === "/") return path === "/";
  if (path.includes("result")) return false;
  return path === href || path.startsWith(`${href}/`);
}

type IconProps = { className?: string };

type NavItem = {
  href: string;
  label: string;
  Icon: React.ComponentType<IconProps>;
};

const NAV_ITEMS: ReadonlyArray<NavItem> = [
  { href: "/", label: "داشبورد", Icon: CustomHomeIcon },
  { href: "/trade", label: "معامله", Icon: Trade2Icon },
  { href: "/wallet", label: "کیف پول", Icon: CustomWalletIcon },
];

export function BottomNav() {
  const path = stripLocale(usePathname() ?? "/");
  const prefetchRoute = useInteractionPrefetch();

  // Render only on the four primary routes.
  const visible = NAV_ITEMS.some((item) => isActive(path, item.href));
  if (!visible) {
    return null;
  }

  return (
    <>
      {/* Spacer keeps page content clear of the fixed bar on mobile, home-indicator inset included. */}
      <div className="h-[calc(4rem+var(--safe-area-bottom))] lg:hidden" aria-hidden />
      <nav
        dir="rtl"
        aria-label="ناوبری اصلی"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border/60 bg-background/95 pb-(--safe-area-bottom) backdrop-blur-sm lg:hidden"
      >
        <ul className="mx-auto flex max-w-[1040px] items-stretch justify-around px-2">
          {NAV_ITEMS.map((item) => {
            const active = isActive(path, item.href);
            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className="flex h-16 flex-col items-center justify-center gap-1"
                  onTouchStart={() => prefetchRoute(item.href)}
                  onMouseEnter={() => prefetchRoute(item.href)}
                >
                  <item.Icon
                    className={cn(
                      "size-6 shrink-0 transition-colors duration-200",
                      active ? "text-brand" : "text-muted-foreground",
                    )}
                  />
                  <span
                    className={cn(
                      "overflow-hidden text-[11px] leading-none font-medium text-brand transition-all duration-300 ease-out",
                      active
                        ? "max-h-4 translate-y-0 opacity-100"
                        : "max-h-0 translate-y-1 opacity-0",
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
