import type { MetadataRoute } from "next";

/**
 * PWA manifest for the panel.
 *
 * Next serves this at `/manifest.webmanifest` and emits the
 * `<link rel="manifest">` automatically — do not add one to `layout.tsx`.
 *
 * `theme_color`/`background_color` track the app chrome (uikit `--background`),
 * not the brand gold: `theme_color` tints the Android status bar, and a gold bar
 * above a white header reads as a rendering bug. The brand colour lives in the
 * icons. The manifest can carry only one `theme_color`; the per-scheme pair
 * (light `#ffffff`, dark `#09090b`) is the `viewport.themeColor` export in
 * `app/layout.tsx`, which also sets `viewport-fit=cover` and the
 * `apple-mobile-web-app-*` metas iOS needs for standalone mode.
 *
 * Only `purpose: "any"` icons for now — `public/icons/` has no maskable set.
 * When one is added, give it its OWN entries rather than `"any maskable"` on the
 * same file: the `any` icons have transparent rounded corners, so a launcher
 * masking them would show the logo floating in a white circle.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "پنل نارگلد",
    short_name: "نارگلد",
    description: "خرید و فروش آنلاین طلا، کیف پول و احراز هویت نارگلد",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "fa",
    dir: "rtl",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    categories: ["finance"],
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "کیف پول",
        url: "/wallet",
        icons: [{ src: "/android-chrome-192x192.png", sizes: "192x192" }],
      },
      {
        name: "معامله",
        url: "/trade",
        icons: [{ src: "/android-chrome-192x192.png", sizes: "192x192" }],
      },
      {
        name: "واریز",
        url: "/deposit",
        icons: [{ src: "/android-chrome-192x192.png", sizes: "192x192" }],
      },
    ],
  };
}
