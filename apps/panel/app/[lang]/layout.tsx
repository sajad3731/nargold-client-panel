import type { ReactNode } from "react";

import { defaultLocale } from "@nargold/i18n";

/**
 * Pass-through layout whose only job is to declare the params for the `[lang]`
 * segment. Without it, `[lang]` is never resolved at prerender time, so the
 * pathname stays unknown and every `usePathname()` in the root-layout chain
 * (`providers`, `conditional-layout`, `route-progress-bar`,
 * `fiat-deposit-method-provider`) suspends — which blocks the static shell for
 * every panel route under Cache Components.
 *
 * Only the default locale is returned: `proxy.ts` rewrites every request in
 * place to `/${defaultLocale}` and redirects any visible locale prefix away, so
 * `/en/...` is never actually served. Params not returned here still render on
 * request, so nothing breaks if that changes.
 */
export function generateStaticParams() {
  return [{ lang: defaultLocale }];
}

export default function LangLayout({ children }: { children: ReactNode }) {
  return children;
}
