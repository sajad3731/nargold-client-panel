"use client";

import { X } from "lucide-react";

import type { Locale } from "@nargold/i18n";
import { Button, Sheet, SheetClose, SheetContent, Switch } from "@nargold/uikit";

import { LocaleLink } from "@/lib/components/locale-link";
import { panelUrl } from "@/lib/utils/panel-links";

import { SignupLink } from "./signup-link";
import { ThemedImage } from "./themed-image";

type NavItem = {
  key: string;
  href: string;
  external: boolean;
};

interface MobileMenuSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  isRTL: boolean;
  /** A panel session is visible on this browser (see `useSignedIn`). */
  signedIn: boolean;
  navItems: NavItem[];
  nav?: Record<string, string>;
  accessibility?: Record<string, string>;
  themeText?: Record<string, string>;
  alt?: Record<string, string>;
  theme?: string;
  onThemeToggle: () => void;
}

export function MobileMenuSheet({
  open,
  onOpenChange,
  locale,
  isRTL,
  signedIn,
  navItems,
  nav,
  accessibility,
  themeText,
  alt,
  theme,
  onThemeToggle,
}: MobileMenuSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {open ? (
        <SheetContent
          side={isRTL ? "right" : "left"}
          className="z-1000 h-full w-full max-w-none border-0 bg-background/50 p-0 backdrop-blur-3xl dark:bg-background/5 [&>button]:hidden"
        >
          <div className="flex items-center justify-between p-4">
            <LocaleLink
              locale={locale}
              onClick={() => onOpenChange(false)}
              className={`flex items-center ${isRTL ? "pr-2" : "pl-2"}`}
            >
              <ThemedImage
                src="/assets/images/nargold-logo.png"
                alt={alt?.nargoldLogo || "Nargold"}
                width={24}
                height={24}
              />
            </LocaleLink>
            <SheetClose asChild>
              <Button variant="ghost" size="icon" className="text-foreground">
                <X className="h-6 w-6" />
                <span className="sr-only">{accessibility?.close || "Close"}</span>
              </Button>
            </SheetClose>
          </div>

          <div className="flex flex-col space-y-4 p-6">
            {navItems.map((item, index) => {
              const className = `text-lg font-medium no-underline py-2 transition-opacity duration-300 text-foreground ${open ? "opacity-100" : "opacity-0"}`;
              const style = {
                transitionDelay: open ? `${index * 50}ms` : `${(navItems.length - index) * 30}ms`,
              };

              if (item.external) {
                return (
                  <a
                    key={item.key}
                    href={item.href}
                    onClick={() => onOpenChange(false)}
                    className={className}
                    style={style}
                    rel="noopener noreferrer"
                  >
                    {nav?.[item.key] || item.key}
                  </a>
                );
              }

              const path = item.href.replace(/^\//, "").replace(/^en\//, "");

              return (
                <LocaleLink
                  key={item.key}
                  locale={locale}
                  path={path}
                  onClick={() => onOpenChange(false)}
                  className={className}
                  style={style}
                >
                  {nav?.[item.key] || item.key}
                </LocaleLink>
              );
            })}

            <div
              className={`flex items-center gap-4 pt-2 transition-opacity duration-300 ${
                open ? "opacity-100" : "opacity-0"
              }`}
              style={{
                transitionDelay: open
                  ? `${(navItems.length + 1) * 50}ms`
                  : `${(navItems.length + 2) * 30}ms`,
              }}
            >
              <Switch dir="ltr" checked={theme === "dark"} onCheckedChange={onThemeToggle} />
              <span className="text-lg font-medium text-foreground">
                {theme === "dark" ? themeText?.darkMode : themeText?.lightMode}
              </span>
            </div>
          </div>

          <div
            className={`absolute right-0 bottom-0 left-0 flex gap-3 p-6 transition-opacity duration-300 ${
              open ? "opacity-100" : "opacity-0"
            }`}
            style={{
              transitionDelay: open
                ? `${(navItems.length + 2) * 50}ms`
                : `${(navItems.length + 3) * 30}ms`,
            }}
          >
            {signedIn ? (
              <Button size="lg" className="w-full" asChild>
                <a href={panelUrl("/")} onClick={() => onOpenChange(false)}>
                  {nav?.panel}
                </a>
              </Button>
            ) : (
              <>
                <Button size="lg" variant="outline" className="w-full" asChild>
                  <SignupLink onClick={() => onOpenChange(false)}>{nav?.signup}</SignupLink>
                </Button>
                <Button size="lg" className="w-full" asChild>
                  <a
                    href={`${process.env.NEXT_PUBLIC_PANEL_URL}/signin`}
                    onClick={() => onOpenChange(false)}
                  >
                    {nav?.login}
                  </a>
                </Button>
              </>
            )}
          </div>
        </SheetContent>
      ) : null}
    </Sheet>
  );
}
