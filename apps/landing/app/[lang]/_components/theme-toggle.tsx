"use client";

import { Moon, Sun } from "lucide-react";

import type { Dictionary } from "@nargold/i18n";
import { Button, useTheme } from "@nargold/uikit";

interface ThemeToggleProps {
  dictionary?: Dictionary;
}

export function ThemeToggle({ dictionary }: ThemeToggleProps = {}) {
  const { theme, setTheme } = useTheme();
  const accessibility = dictionary?.accessibility as Record<string, string> | undefined;

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
      <span className="sr-only">{accessibility?.toggleTheme || "Toggle theme"}</span>
    </Button>
  );
}
