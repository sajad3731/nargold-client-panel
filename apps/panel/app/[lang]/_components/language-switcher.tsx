"use client";

import { usePathname } from "next/navigation";

import { languages, useLanguage, type Locale } from "@nargold/i18n";
import { Button } from "@nargold/uikit";

export function LanguageSwitcher() {
  const { locale } = useLanguage();
  const pathname = usePathname();

  const switchLanguage = (newLocale: Locale) => {
    if (newLocale === locale) return;

    // Get the path segments
    const segments = pathname.split("/").filter(Boolean);

    // Remove the current locale from segments (it's at index 0)
    const pathWithoutLocale = segments.slice(1).join("/");

    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload on purpose: a locale switch must start from clean client state
    window.location.href = `/${newLocale}${pathWithoutLocale ? `/${pathWithoutLocale}` : ""}`;
  };

  // Get the opposite locale
  const targetLocale: Locale = locale === "fa" ? "en" : "fa";
  const targetLanguage = languages[targetLocale];

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => switchLanguage(targetLocale)}
      className="gap-2"
    >
      <span className="text-base">{targetLocale === "fa" ? "🇮🇷" : "🇬🇧"}</span>
      <span>{targetLanguage.nativeName}</span>
    </Button>
  );
}
