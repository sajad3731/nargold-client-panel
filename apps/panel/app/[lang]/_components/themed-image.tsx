"use client";

import Image, { type ImageProps } from "next/image";

import { useIsClient, useTheme } from "@nargold/uikit";

/**
 * ThemedImage - A wrapper around Next.js Image component that automatically
 * switches between light and dark mode images based on the current theme.
 *
 * ## Folder Structure Pattern
 *
 * Images should be organized in a folder-based structure with `light/` and `dark/` subfolders:
 *
 * ```
 * public/assets/images/
 * ├── home/
 * │   ├── hero/
 * │   │   ├── light/
 * │   │   │   └── logo.png
 * │   │   └── dark/
 * │   │       └── logo.png
 * │   └── why-nargold/
 * │       ├── light/
 * │       │   └── kyc.png
 * │       └── dark/
 * │           └── kyc.png
 * └── footer/
 *     ├── light/
 *     │   └── logo.svg
 *     └── dark/
 *         └── logo.svg
 * ```
 *
 * When using ThemedImage, provide the base path (without `light/` or `dark/`):
 * - Base path: `/assets/images/home/hero/logo.png`
 * - Automatically resolves to: `/assets/images/home/hero/light/logo.png` or `/assets/images/home/hero/dark/logo.png`
 *
 * ## Usage
 *
 * @example
 * ```tsx
 * <ThemedImage
 *   src="/assets/images/home/hero/logo.png"
 *   alt="Logo"
 *   width={100}
 *   height={100}
 * />
 * ```
 *
 * ## Behavior
 *
 * - Automatically detects current theme (light/dark) using `useTheme` hook
 * - Constructs theme-specific path by inserting `light/` or `dark/` folder before filename
 * - Falls back to original path if theme-specific image doesn't exist
 * - Skips theme resolution for paths already containing `/light/` or `/dark/`
 * - Supports all Next.js Image component props
 *
 * ## Notes
 *
 * - Shared images (like root-level logos) that don't need theme variants can use regular `Image` component
 * - For static imports (object src), theme variants must be handled manually
 */
export function ThemedImage({ src, ...props }: ImageProps) {
  const { theme, resolvedTheme } = useTheme();
  // Handle hydration - default to light on initial render/refresh
  const mounted = useIsClient();

  // Determine the actual theme (handle "system" theme)
  // Default to "light" on page refresh/initial render to avoid hydration issues
  const currentTheme = mounted ? resolvedTheme || theme || "light" : "light";

  // Resolve the themed image path
  const resolveThemedPath = (source: typeof src, theme: string) => {
    if (typeof source !== "string") {
      // If src is an object (Next.js static import), return as-is
      return source;
    }

    // Skip theme resolution for images that don't need it
    if (source.includes("/light/") || source.includes("/dark/")) {
      return source;
    }

    // Extract directory and filename
    const pathParts = source.split("/");
    const filename = pathParts.pop();
    const directory = pathParts.join("/");

    if (!filename) {
      return source;
    }

    // Construct theme-specific path
    const themeFolder = theme === "dark" ? "dark" : "light";
    return `${directory}/${themeFolder}/${filename}`;
  };

  // For priority images, use light theme for SSR to avoid hydration mismatch
  // For non-priority images, show placeholder until mounted
  const lazySrc = mounted ? resolveThemedPath(src, currentTheme) : src; // placeholder is shown until mounted
  const imageSrc = props.preload
    ? resolveThemedPath(src, mounted ? currentTheme : "light")
    : lazySrc;

  // For priority images, don't wait for mount to avoid LCP delay
  // For non-priority images, show placeholder until mounted to prevent hydration issues
  if (!mounted && !props.preload) {
    const { width, height, fill, className, style, alt } = props;

    // If using fill prop, render a placeholder div with same styling
    if (fill) {
      return <div className={className} style={style} aria-label={alt} role="img" />;
    }

    // If using width/height, render a placeholder with same dimensions
    return (
      <div
        className={className}
        style={{
          width: width !== undefined && width !== 0 ? `${width}px` : undefined,
          height: height !== undefined && height !== 0 ? `${height}px` : undefined,
          ...style,
        }}
        aria-label={alt}
        role="img"
      />
    );
  }

  return <Image src={imageSrc} {...props} alt={props.alt} />;
}
