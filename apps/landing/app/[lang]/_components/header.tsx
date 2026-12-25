"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun } from "lucide-react";

import { useLanguage, type Dictionary, type Locale } from "@nargold/i18n";
import { Button, useTheme } from "@nargold/uikit";

import { LocaleLink } from "@/lib/components/locale-link";
import { useHeaderVariant } from "@/lib/contexts/header-variant-context";
import {
  PUBLIC_FEATURE_KEYS,
  type PublicFeatureKey,
  type PublicFeatures,
} from "@/lib/features/feature-keys";
import { useSignedIn } from "@/lib/hooks/use-signed-in";
import { localePath, stripLocalePrefix } from "@/lib/utils/locale-path";
import { panelTradeCta, panelUrl } from "@/lib/utils/panel-links";

import { SignupLink } from "./signup-link";
import { ThemedImage } from "./themed-image";

const MobileMenuSheet = dynamic(
  () => import("./mobile-menu-sheet").then((mod) => mod.MobileMenuSheet),
  { ssr: false, loading: () => null },
);

interface HeaderProps {
  dictionary: Dictionary;
  /** Server-provided locale from `[lang]` — preferred over client context for hrefs */
  locale: Locale;
  /** Server-resolved feature visibility, so hidden items never flash in. */
  features: PublicFeatures;
}

type HeaderNavItem = (
  { key: string; path: string } | { key: string; href: string; external: true }
) & { feature?: PublicFeatureKey };

const PANEL_URL = process.env.NEXT_PUBLIC_PANEL_URL ?? "";

const HEADER_NAV_ITEMS: HeaderNavItem[] = [
  {
    key: "trade",
    href: panelTradeCta({ signedIn: false }),
    external: true,
  },
  { key: "markets", path: "markets" },
  { key: "referral", path: "referral", feature: PUBLIC_FEATURE_KEYS.LANDING_REFERRAL },
  { key: "blog", href: "https://nargold-landing-demo.sajad-mahdian.workers.dev/blog", external: true },
  { key: "application", path: "application" },
  { key: "contact", path: "contact" },
  { key: "about", path: "about" },
];

function isExternalNavItem(
  item: HeaderNavItem,
): item is Extract<HeaderNavItem, { external: true }> {
  return "external" in item;
}

export function Header({ dictionary, locale: localeProp, features }: HeaderProps) {
  const { locale: contextLocale } = useLanguage();
  // Prefer the server prop so SSR/CSR hrefs always share the same locale source
  const locale = localeProp ?? contextLocale;
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const themeButtonRef = useRef<HTMLButtonElement>(null);
  const mobileThemeButtonRef = useRef<HTMLButtonElement>(null);
  const signedIn = useSignedIn();
  const navItems = HEADER_NAV_ITEMS.filter((item) => !item.feature || features[item.feature]).map(
    (item) =>
      // The trade entry skips the signin hop once a panel session is visible.
      item.key === "trade" && isExternalNavItem(item)
        ? { ...item, href: panelTradeCta({ signedIn }) }
        : item,
  );
  const nav = dictionary.nav as Record<string, string> | undefined;
  const accessibility = dictionary.accessibility as Record<string, string> | undefined;
  const themeText = dictionary.theme as Record<string, string> | undefined;
  const alt = dictionary.alt as Record<string, string> | undefined;

  const { variant } = useHeaderVariant();
  const isHeroVariant = variant !== "default";

  const handleThemeToggle = (buttonRef: React.RefObject<HTMLButtonElement | null>) => {
    const button = buttonRef.current;
    const newTheme = theme === "dark" ? "light" : "dark";

    let x = "50%";
    let y = "0%";

    if (button) {
      const rect = button.getBoundingClientRect();
      x = `${rect.left + rect.width / 2}px`;
      y = `${rect.top + rect.height / 2}px`;
    }

    document.documentElement.style.setProperty("--theme-transition-x", x);
    document.documentElement.style.setProperty("--theme-transition-y", y);

    if (typeof document !== "undefined" && "startViewTransition" in document) {
      (
        document as Document & {
          startViewTransition: (cb: () => void) => void;
        }
      ).startViewTransition(() => {
        setTheme(newTheme);
      });
    } else {
      setTheme(newTheme);
    }
  };

  const pathnameWithoutLocale = stripLocalePrefix(pathname ?? "");

  const isActive = (path?: string) => {
    if (!path) return false;
    const normalized = path.replace(/^\/+/, "");
    return (
      pathnameWithoutLocale === normalized || pathnameWithoutLocale.startsWith(`${normalized}/`)
    );
  };

  const navClassName = (active: boolean) => {
    const activeTone = isHeroVariant ? "text-white" : "text-foreground";
    const idleTone = isHeroVariant
      ? "text-white/70 hover:text-white"
      : "text-muted-foreground hover:text-foreground";
    return `text-sm font-medium no-underline transition-all duration-200 mix-blend-difference ${active ? activeTone : idleTone}`;
  };

  const isRTL = locale === "fa";

  return (
    <>
      <header className="fixed top-0 right-0 left-0 z-50 backdrop-blur-sm">
        <div className="mx-auto w-full px-4 lg:max-w-[1072px]">
          <div className="flex h-16 items-center justify-between gap-4 lg:h-20 lg:gap-8">
            <div className="hidden items-center lg:flex">
              <LocaleLink
                locale={locale}
                className="flex items-center no-underline transition-opacity hover:opacity-80"
              >
                {isHeroVariant ? (
                  <Image
                    src="/assets/images/dark/nargold-logo.png"
                    alt={alt?.nargoldLogo || "Nargold"}
                    width={32}
                    height={32}
                    priority
                  />
                ) : (
                  <ThemedImage
                    src="/assets/images/nargold-logo.png"
                    alt={alt?.nargoldLogo || "Nargold"}
                    width={32}
                    height={32}
                    preload
                  />
                )}
              </LocaleLink>
            </div>

            <div className={`flex items-center lg:hidden ${isRTL ? "pr-2" : "pl-2"}`}>
              <LocaleLink
                locale={locale}
                className="flex items-center no-underline transition-opacity hover:opacity-80"
              >
                {isHeroVariant ? (
                  <Image
                    src="/assets/images/dark/nargold-logo.png"
                    alt={alt?.nargoldLogo || "Nargold"}
                    width={24}
                    height={24}
                    priority
                  />
                ) : (
                  <ThemedImage
                    src="/assets/images/nargold-logo.png"
                    alt={alt?.nargoldLogo || "Nargold"}
                    width={24}
                    height={24}
                    preload
                  />
                )}
              </LocaleLink>
            </div>

            <nav className="hidden flex-1 lg:flex" aria-label="Main navigation">
              <ul className="m-0 flex list-none items-center gap-6 p-0">
                {navItems.map((item) => (
                  <li key={item.key}>
                    {isExternalNavItem(item) ? (
                      <a href={item.href} className={navClassName(false)} rel="noopener noreferrer">
                        {nav?.[item.key] || item.key}
                      </a>
                    ) : (
                      <LocaleLink
                        locale={locale}
                        path={item.path}
                        className={navClassName(isActive(item.path))}
                      >
                        {nav?.[item.key] || item.key}
                      </LocaleLink>
                    )}
                  </li>
                ))}
              </ul>
            </nav>

            <div className="hidden items-center gap-3 lg:flex">
              <Button
                ref={themeButtonRef}
                variant="ghost"
                size="icon"
                onClick={() => handleThemeToggle(themeButtonRef)}
                className={`relative h-10 w-10 overflow-hidden rounded-full ${isHeroVariant ? "hover:bg-black" : ""}`}
              >
                <Sun
                  className={`h-5 w-5 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90 ${isHeroVariant ? "text-white" : ""}`}
                />
                <Moon
                  className={`absolute h-5 w-5 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0 ${isHeroVariant ? "text-white" : ""}`}
                />
                <span className="sr-only">{accessibility?.toggleTheme || "Toggle theme"}</span>
              </Button>
              {signedIn ? (
                <Button className="min-w-16 px-3" size="sm" asChild>
                  <a href={panelUrl("/")}>{nav?.panel}</a>
                </Button>
              ) : (
                <>
                  <Button className="min-w-16 px-3" variant="secondary" size="sm" asChild>
                    <a href={`${PANEL_URL}/signin`}>{nav?.login}</a>
                  </Button>
                  <Button className="min-w-16 px-3" size="sm" asChild>
                    <SignupLink>{nav?.signup}</SignupLink>
                  </Button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <Button className="min-w-16 px-3" variant="default" size="sm" asChild>
                <a
                  href={signedIn ? panelUrl("/") : `${PANEL_URL}/signin`}
                  className={isHeroVariant ? "bg-white text-black!" : ""}
                >
                  {signedIn ? nav?.panel : nav?.login}
                </a>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(true)}
                aria-label={accessibility?.openMenu || "Open menu"}
                className={isHeroVariant ? "hover:bg-black" : ""}
              >
                <Menu className={`h-6 w-6 ${isHeroVariant ? "text-white" : ""}`} />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {mobileMenuOpen ? (
        <MobileMenuSheet
          open={mobileMenuOpen}
          onOpenChange={setMobileMenuOpen}
          locale={locale}
          isRTL={isRTL}
          signedIn={signedIn}
          navItems={navItems.map((item) =>
            isExternalNavItem(item)
              ? { key: item.key, href: item.href, external: true }
              : {
                  key: item.key,
                  href: localePath(locale, item.path),
                  external: false,
                },
          )}
          nav={nav}
          accessibility={accessibility}
          themeText={themeText}
          alt={alt}
          theme={theme}
          onThemeToggle={() => handleThemeToggle(mobileThemeButtonRef)}
        />
      ) : null}
    </>
  );
}
