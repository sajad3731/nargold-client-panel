/** @type {import('next').NextConfig} */
const path = require("path");
const { withSentryConfig } = require("@sentry/nextjs");

const uikitSrcPath = path.resolve(__dirname, "../../libs/uikit/src");
const dataSrcPath = path.resolve(__dirname, "../../libs/data/src");
const uikitChartPath = path.resolve(__dirname, "../../libs/uikit/src/components/ui/chart.tsx");
const uikitCalendarPath = path.resolve(
  __dirname,
  "../../libs/uikit/src/components/ui/calendar.tsx",
);

const isDev = process.env.NODE_ENV === "development";

const nextConfig = {
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // Next traces @swc/helpers using CJS conditions, but @swc/helpers 0.5.23
  // (pulled in by next 16.3) adds a "module-sync" export condition that Node
  // >= 20.19 honors on require(), so the runtime loads the ESM variant. Without
  // this include the standalone bundle ships only cjs/ and the server crashes
  // on boot with MODULE_NOT_FOUND on esm/_interop_require_default.js.
  allowedDevOrigins: ["192.168.1.116"],
  outputFileTracingIncludes: {
    "/**/*": ["../../node_modules/.pnpm/@swc+helpers@*/node_modules/@swc/helpers/esm/**"],
  },
  transpilePackages: ["@nargold/uikit", "@nargold/data", "@nargold/utils", "@nargold/i18n"],
  productionBrowserSourceMaps: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "assets.example.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "assets.example.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "assets.example.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "assets.example.com",
        pathname: "**",
      },
    ],
  },
  experimental: {
    // Every route in this app sits under a client-side auth guard
    // (AuthGuard / GuestGuard in components/auth/auth-guard.tsx). Those guards
    // return <AuthLoadingFallback /> while `isInitialized` is false, which is
    // always the case during prerender, so `{children}` is never rendered and
    // Next 16.3 reports every page as a "dropped segment"
    // (nextjs.org/docs/messages/instant-unrendered-segment).
    //
    // 'manual-warning' limits instant-navigation validation to segments that
    // explicitly `export const instant = true`. Flip back to the default
    // 'warning' once the guards render `{children}` unconditionally.
    instantInsights: {
      validationLevel: "manual-warning",
    },
    // Avoid optimizing @nargold/uikit / @radix-ui — it can duplicate Dialog/Sheet
    // React context and break prerender (DialogPortal must be used within Dialog).
    optimizePackageImports: [
      "@nargold/i18n",
      "@nargold/data",
      "@nargold/utils",
      "lucide-react",
      "date-fns",
      "date-fns-jalali",
    ],
  },
  // Next 16 defaults to Turbopack. An empty `turbopack` block acknowledges the
  // webpack config below (also injected by withSentryConfig). Do NOT put absolute
  // filesystem paths in resolveAlias — Turbopack treats them as server-relative
  // (`./Volumes/...`) and fails. Aliases come from tsconfig `paths` instead.
  turbopack: {},
  async headers() {
    return [
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: isDev ? "no-store, must-revalidate" : "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // The service worker script must never be cached by a browser or CDN.
        //
        // PWA update detection works by `registration.update()` re-fetching
        // this file and diffing the bytes against the installed worker. The
        // bytes change every release because scripts/build-sw.mjs stamps the
        // build version into it. If anything in front of the app serves a
        // cached copy, that diff is always empty, no update is ever detected,
        // and clients silently pin themselves to an old build — with no error
        // anywhere. Verify this header survives the CDN after deploy.
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          { key: "Service-Worker-Allowed", value: "/" },
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
        ],
      },
      {
        // Short cache: the manifest changes rarely, but an installed PWA reads
        // it to pick up renamed icons and shortcuts, so it must not be immutable.
        source: "/manifest.webmanifest",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600" }],
      },
      {
        // Next image optimizer output — long cache for remote logos/banners.
        source: "/_next/image",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
  // Kept for `next build --webpack` paths.
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@": uikitSrcPath,
      "@nargold/data": dataSrcPath,
      "@nargold/uikit/chart": uikitChartPath,
      "@nargold/uikit/calendar": uikitCalendarPath,
    };

    // Swiper ships ESM `.mjs`; without this, webpack can leave named imports
    // undefined and trigger remount loops (e.g. wallet carousels).
    config.module.rules.push({
      test: /\.mjs$/,
      include: /node_modules[\\/]swiper/,
      type: "javascript/auto",
      resolve: {
        fullySpecified: false,
      },
    });

    return config;
  },
};

const sentryEnabled = process.env.NEXT_PUBLIC_ENABLE_SENTRY === "1";

// Portfolio demo: no image optimizer on the free Worker.
if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
  nextConfig.images = { ...nextConfig.images, unoptimized: true };
  // Its "@" alias would shadow the app's own "@/*" tsconfig path under vinext.
  delete nextConfig.webpack;
  // vinext rewrites these barrel imports wrongly in production builds.
  if (nextConfig.experimental) {
    delete nextConfig.experimental.optimizePackageImports;
    delete nextConfig.experimental.proxyClientMaxBodySize;
    delete nextConfig.experimental.proxyTimeout;
  }
}

module.exports = sentryEnabled
  ? withSentryConfig(nextConfig, {
      silent: true,
      webpack: {
        treeshake: {
          removeDebugLogging: true,
        },
      },
    })
  : nextConfig;
