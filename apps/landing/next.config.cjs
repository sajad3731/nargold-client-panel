const path = require("path");
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

const uikitSrcPath = path.resolve(__dirname, "../../libs/uikit/src");
const uikitChartPath = path.resolve(__dirname, "../../libs/uikit/src/components/ui/chart.tsx");
const uikitCalendarPath = path.resolve(
  __dirname,
  "../../libs/uikit/src/components/ui/calendar.tsx",
);

const isDev = process.env.NODE_ENV === "development";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // `content` replaces the old REVALIDATE_CONTENT_SECONDS = 300 fetch option.
  // No built-in profile matches 300s (minutes=60, hours=3600). `stale` is kept at
  // 300s so this content still qualifies for the prefetched App Shell, which
  // requires a stale time of at least 5 minutes.
  cacheLife: {
    content: { stale: 300, revalidate: 300, expire: 60 * 60 },
  },
  // Next traces @swc/helpers using CJS conditions, but @swc/helpers 0.5.23
  // (pulled in by next 16.3) adds a "module-sync" export condition that Node
  // >= 20.19 honors on require(), so the runtime loads the ESM variant. Without
  // this include the standalone bundle ships only cjs/ and the server crashes
  // on boot with MODULE_NOT_FOUND on esm/_interop_require_default.js.
  outputFileTracingIncludes: {
    "/**/*": ["../../node_modules/.pnpm/@swc+helpers@*/node_modules/@swc/helpers/esm/**"],
  },
  transpilePackages: ["@nargold/uikit", "@nargold/data", "@nargold/utils", "@nargold/i18n"],
  compress: true,
  // Avoid shipping browser source maps into production evaluation paths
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
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  experimental: {
    optimizeCss: true,
    optimizePackageImports: [
      "@nargold/uikit",
      "@nargold/i18n",
      "@nargold/data",
      "@nargold/utils",
      "lucide-react",
      "@radix-ui/react-dialog",
      "@radix-ui/react-accordion",
      "@radix-ui/react-tabs",
      "@radix-ui/react-slot",
      "@radix-ui/react-switch",
      "date-fns",
      "date-fns-jalali",
    ],
    optimizeServerReact: true,
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? {
            exclude: ["error", "warn"],
          }
        : false,
  },
  // Next 16 defaults to Turbopack. Empty `turbopack` acknowledges the webpack
  // config below. Absolute resolveAlias paths break Turbopack (treated as
  // `./Volumes/...`). Aliases come from tsconfig `paths` instead.
  turbopack: {},
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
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
      // Prod only: Turbopack dev chunk URLs are not content-hashed, so `immutable`
      // in dev pins stale chunks in the browser ("module factory is not available").
      ...(isDev
        ? []
        : [
            {
              source: "/_next/static/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
          ]),
    ];
  },
  // Kept for `next build --webpack` / ANALYZE paths.
  webpack: (config, { dev, isServer }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@": uikitSrcPath,
      "@nargold/uikit/chart": uikitChartPath,
      "@nargold/uikit/calendar": uikitCalendarPath,
    };

    if (!dev && !isServer) {
      config.devtool = false;
    }

    return config;
  },
};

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

module.exports = withBundleAnalyzer(nextConfig);
