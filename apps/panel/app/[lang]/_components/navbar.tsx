import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";

export function Navbar() {
  return (
    <header className="app-chrome fixed right-0 left-0 z-50 flex justify-end gap-2 p-4 max-lg:pt-[calc(1rem+var(--header-safe-top))]">
      <LanguageSwitcher />
      <ThemeToggle />
    </header>
  );
}
