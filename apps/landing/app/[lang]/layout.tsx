import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";

import { defaultLocale, getDirection, LanguageProvider } from "@nargold/i18n";
import { cn, UIKitProvider } from "@nargold/uikit";

import { getDictionary } from "../../i18n";
import { Header } from "./_components/header";
import { QueryProvider } from "./_components/query-provider";
import { ReferralCapture } from "./_components/signup-link";

import "../globals.css";

import { ThemeScript } from "@nargold/uikit/components/theme-script";

import { HeaderVariantProvider } from "@/lib/contexts/header-variant-context";
import { getPublicFeatures } from "@/lib/features/features";
import { localeUrl } from "@/lib/utils/locale-path";
import { resolveLocale } from "@/lib/utils/resolve-locale";

// Load Inter font for English - only load regular and bold weights
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "700"],
  preload: true,
  adjustFontFallback: true,
  fallback: ["system-ui", "Segoe UI", "Arial", "sans-serif"],
});

// Load IRANYekanXFaNum fonts from uikit package - only load essential weights
const iranYekanXFaNum = localFont({
  src: [
    {
      path: "../../../../libs/uikit/src/styles/fonts/IRANYekanXFaNum-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../../../libs/uikit/src/styles/fonts/IRANYekanXFaNum-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../../../libs/uikit/src/styles/fonts/IRANYekanXFaNum-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-iran-yekan-x-fa-num",
  display: "swap",
  // fa is the default locale — preload + metric-matched fallbacks reduce CLS
  preload: true,
  adjustFontFallback: "Arial",
  fallback: ["Tahoma", "Arial", "sans-serif"],
});

export async function generateStaticParams() {
  return [{ lang: defaultLocale }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);
  const dict = await getDictionary(lang, ["common", "landing"]);
  const app = dict.app as Record<string, string> | undefined;

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://nargold-landing-demo.sajad-mahdian.workers.dev";

  return {
    title: {
      default: app?.name_seo || "Nargold",
      template: `%s`,
    },
    description: app?.description,
    robots: {
      index: true,
      follow: true,
    },
    icons: {
      icon: "/favicon.ico",
      shortcut: "/android-chrome-192x192.png",
      apple: "/apple-touch-icon.png",
      other: [
        {
          url: "/android-chrome-512x512.png",
          sizes: "512x512",
          type: "image/png",
        },
      ],
    },
    alternates: {
      canonical: localeUrl(baseUrl, lang),
      languages: {
        fa: localeUrl(baseUrl, "fa"),
        "x-default": localeUrl(baseUrl, "fa"),
      },
    },
    openGraph: {
      locale: lang === "fa" ? "fa_IR" : "en_US",
    },
  };
}

interface RootLayoutProps {
  children: React.ReactNode;
  // Next.js 16 LayoutProps types `[lang]` as `string` — narrow via resolveLocale.
  params: Promise<{ lang: string }>;
}

export default async function RootLayout({ children, params }: RootLayoutProps) {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);
  const direction = getDirection(lang);
  const [dictionary, features] = await Promise.all([
    getDictionary(lang, ["common", "landing"]),
    getPublicFeatures(),
  ]);

  return (
    <html
      lang={lang}
      dir={direction}
      className={cn(
        lang === "fa" ? iranYekanXFaNum.variable : inter.variable,
        `locale-${lang}`,
        "overflow-x-hidden",
      )}
      suppressHydrationWarning
    >
      <body>
        <ThemeScript />
        <LanguageProvider initialLocale={lang} initialDictionary={dictionary} routingMode="url">
          <QueryProvider>
            <UIKitProvider direction={direction} locale={lang}>
              <HeaderVariantProvider>
                <ReferralCapture />
                <Header dictionary={dictionary} locale={lang} features={features} />
                <main className="min-h-screen pt-0!">{children}</main>
              </HeaderVariantProvider>
            </UIKitProvider>
          </QueryProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
