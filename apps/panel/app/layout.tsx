import type { Metadata, Viewport } from "next";

import "./globals.css";

import { ThemeScript } from "@nargold/uikit/components/theme-script";

import { ApiBaseUrlScript } from "./[lang]/_components/api-base-url-script";
import { ConditionalLayout } from "./[lang]/_components/conditional-layout";
import { Providers } from "./[lang]/_components/providers";
import { ResourceHints } from "./[lang]/_components/resource-hints";

/**
 * `maximumScale: 1` stops iOS Safari from zooming the page when an input with a
 * font-size under 16px gets focus. `viewportFit: "cover"` lets the layout extend
 * under the notch and home indicator so `env(safe-area-inset-*)` reports real
 * values (it is always 0px without it); `globals.css` turns those into the
 * `--safe-area-*` variables the headers, bottom nav and full-screen layouts pad
 * with. `themeColor` tints the iOS standalone status bar and the Android bar in
 * each scheme, tracking uikit's `--background` token so the bar reads as part
 * of the header rather than a white strip above it.
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

// Generate metadata with language alternates
export async function generateMetadata(): Promise<Metadata> {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_LANDING_URL || "https://nargold-landing-demo.sajad-mahdian.workers.dev";

  return {
    title: {
      default: "پلتفرم خرید آنلاین طلا و نقره آبشده | پنل نارگلد",
      template: `%s | پنل نارگلد`,
    },
    description: "پلتفرم خرید آنلاین طلا و نقره آبشده",
    robots: {
      index: false,
      follow: false,
    },
    // iOS ignores the manifest for these; they have to be meta tags. `default`
    // keeps the status bar opaque in the `themeColor` above instead of letting
    // content scroll under it.
    appleWebApp: {
      capable: true,
      title: "نارگلد",
      statusBarStyle: "default",
    },
    // Next emits the standard `mobile-web-app-capable` for `capable`; iOS before
    // 17.4 only reads the Apple-prefixed one, so emit that too.
    other: {
      "apple-mobile-web-app-capable": "yes",
    },
    icons: {
      icon: "/favicon.ico",
      shortcut: "/android-chrome-192x192.png",
      apple: "/apple-touch-icon.png",
      other: [{ url: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" }],
    },
    alternates: {
      canonical: `${baseUrl}`,
      languages: {
        en: `${baseUrl}`,
        fa: `${baseUrl}`,
        "x-default": `${baseUrl}`,
      },
    },
    openGraph: {
      locale: "fa_IR",
      alternateLocale: ["en_US"],
    },
  };
}

interface RootLayoutProps {
  children: React.ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="fa"
      dir="rtl"
      // className={`${inter.variable} ${vazir.variable} locale-${lang}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeScript />
        <ResourceHints />
        <ApiBaseUrlScript />
        <Providers direction="rtl">
          <ConditionalLayout>{children}</ConditionalLayout>
        </Providers>
      </body>
    </html>
  );
}
