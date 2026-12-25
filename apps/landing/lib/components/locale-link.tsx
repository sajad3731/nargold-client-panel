"use client";

import type { ComponentProps, MouseEvent, ReactNode } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";

import { defaultLocale, useLanguage, type Locale } from "@nargold/i18n";

import { localePath } from "@/lib/utils/locale-path";

type LocaleLinkProps = {
  locale?: Locale;
  /** Path without locale prefix, e.g. `""`, `"about"`, `"markets/gold18"` */
  path?: string;
  children: ReactNode;
  className?: string;
  prefetch?: boolean;
  onClick?: ComponentProps<"a">["onClick"];
} & Omit<ComponentProps<"a">, "href" | "onClick">;

/**
 * Locale-aware link that keeps fa unprefixed (`/`, `/about`) and en prefixed
 * (`/en`, `/en/about`).
 *
 * Default-locale links render a plain `<a>` so Next.js Link cannot rewrite
 * `href="/"` → `href="/fa"` under the rewritten `[lang]` segment (hydration bug).
 */
export function LocaleLink({
  locale: localeProp,
  path = "",
  children,
  className,
  prefetch,
  onClick,
  ...rest
}: LocaleLinkProps) {
  const { locale: contextLocale } = useLanguage();
  const locale = localeProp ?? contextLocale;
  const href = localePath(locale, path);
  const router = useRouter();

  if (locale === defaultLocale) {
    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event);
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.altKey ||
        event.ctrlKey ||
        event.shiftKey
      ) {
        return;
      }
      event.preventDefault();
      router.push(href);
    };

    return (
      <a href={href} className={className} onClick={handleClick} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <NextLink href={href} className={className} prefetch={prefetch} {...rest}>
      {children}
    </NextLink>
  );
}
