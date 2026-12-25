"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Theme = "light" | "dark" | "system";
type ResolvedTheme = "light" | "dark";

export interface ThemeProviderProps {
  children: ReactNode;
  attribute?: "class";
  defaultTheme?: Theme;
  enableSystem?: boolean;
  disableTransitionOnChange?: boolean;
  storageKey?: string;
  forcedTheme?: ResolvedTheme;
}

export interface UseThemeProps {
  theme: Theme | undefined;
  setTheme: (theme: Theme) => void;
  resolvedTheme: ResolvedTheme | undefined;
  themes: string[];
  systemTheme: ResolvedTheme | undefined;
  forcedTheme?: ResolvedTheme;
}

const ThemeContext = createContext<UseThemeProps | undefined>(undefined);

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStoredTheme(storageKey: string, fallback: Theme): Theme {
  if (typeof window === "undefined") {
    return fallback;
  }
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored === "light" || stored === "dark" || stored === "system") {
      return stored;
    }
  } catch {
    // localStorage can throw in private mode
  }
  return fallback;
}

function resolveTheme(theme: Theme, systemTheme: ResolvedTheme): ResolvedTheme {
  switch (theme) {
    case "light":
      return "light";
    case "dark":
      return "dark";
    case "system":
      return systemTheme;
    default: {
      const _exhaustive: never = theme;
      return _exhaustive;
    }
  }
}

function applyThemeClass(resolved: ResolvedTheme) {
  const html = document.documentElement;
  html.classList.remove("light", "dark");
  html.classList.add(resolved);
  html.style.colorScheme = resolved;
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  enableSystem = true,
  storageKey = "theme",
  forcedTheme,
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme | undefined>(() => {
    if (typeof window === "undefined") {
      return undefined;
    }
    return readStoredTheme(storageKey, defaultTheme);
  });
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme | undefined>(() => {
    if (typeof window === "undefined" || !enableSystem) {
      return undefined;
    }
    return getSystemTheme();
  });

  const resolvedTheme = useMemo<ResolvedTheme | undefined>(() => {
    if (forcedTheme) {
      return forcedTheme;
    }
    if (!theme) {
      return undefined;
    }
    return resolveTheme(theme, systemTheme ?? "light");
  }, [forcedTheme, theme, systemTheme]);

  useEffect(() => {
    if (!enableSystem) {
      return;
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setSystemTheme(getSystemTheme());
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [enableSystem]);

  useEffect(() => {
    if (!resolvedTheme) {
      return;
    }
    applyThemeClass(resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = useCallback(
    (next: Theme) => {
      setThemeState(next);
      try {
        localStorage.setItem(storageKey, next);
      } catch {
        // localStorage can throw in private mode
      }
    },
    [storageKey],
  );

  const value = useMemo<UseThemeProps>(
    () => ({
      theme: forcedTheme ?? theme,
      setTheme,
      resolvedTheme,
      themes: enableSystem ? ["light", "dark", "system"] : ["light", "dark"],
      systemTheme,
      forcedTheme,
    }),
    [forcedTheme, theme, setTheme, resolvedTheme, enableSystem, systemTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): UseThemeProps {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      theme: undefined,
      setTheme: () => undefined,
      resolvedTheme: undefined,
      themes: [],
      systemTheme: undefined,
    };
  }
  return context;
}
