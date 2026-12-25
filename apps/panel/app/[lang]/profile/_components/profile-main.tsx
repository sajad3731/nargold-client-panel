"use client";

import React from "react";
import { usePathname } from "next/navigation";

import { cn } from "@nargold/uikit";

/**
 * The profile shell's content surface. Most profile screens sit on one rounded
 * card; the gift screen composes its own cards, so the shell steps back to a
 * plain container there. Client-only because the choice depends on the route
 * (`endsWith` rather than `===` because of the `[lang]` segment).
 */
export function ProfileMain({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStandalone = Boolean(pathname?.endsWith("/profile/gift"));

  return (
    <main
      className={cn(
        "w-full rounded-3xl bg-background lg:flex lg:p-6",
        isStandalone && "rounded-none bg-transparent lg:block lg:p-0",
      )}
    >
      {children}
    </main>
  );
}
