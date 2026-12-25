"use client";

/**
 * Blocking theme bootstrap for FOUC prevention.
 *
 * The inline script runs from server HTML before paint. React 19 does not
 * execute `<script>` created during a client render (the not-found fallback
 * is one of those), so the browser applies the same theme directly and renders
 * a non-executable data block that hydration can match.
 */

const THEME_BOOTSTRAP = `(function(){try{var t=localStorage.getItem("theme")||"system";var d=t==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t;var e=document.documentElement;e.classList.remove("light","dark");e.classList.add(d);if(d==="light"||d==="dark")e.style.colorScheme=d}catch(e){}})();`;

function applyThemeFromStorage() {
  try {
    const stored = localStorage.getItem("theme") || "system";
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const systemTheme = prefersDark ? "dark" : "light";
    const resolved = stored === "system" ? systemTheme : stored;
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(resolved);
    if (resolved === "light" || resolved === "dark") {
      root.style.colorScheme = resolved;
    }
  } catch {
    // localStorage and matchMedia can throw in locked-down browsers
  }
}

if (typeof window !== "undefined") {
  applyThemeFromStorage();
}

export function ThemeScript() {
  const onClient = typeof window !== "undefined";

  return (
    <script
      suppressHydrationWarning
      type={onClient ? "application/json" : undefined}
      // eslint-disable-next-line react/no-danger -- static inline script, no interpolated input
      dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }}
    />
  );
}
