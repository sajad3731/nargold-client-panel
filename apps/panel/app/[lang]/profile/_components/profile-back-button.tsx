"use client";

import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { Button } from "@nargold/uikit";

import { useBackStack } from "@/lib/back-stack";

/** Client-only back control so the profile layout shell can stay a Server Component. */
export function ProfileBackButton() {
  const { goBack } = useBackStack();
  const pathname = usePathname();

  // The gift screen pairs Back with its own guide trigger in a single row, so
  // it renders the control itself (see profile/gift/_components/gift-top-bar).
  // `endsWith` rather than `===` because of the `[lang]` segment.
  if (pathname?.endsWith("/profile/gift")) return null;

  return (
    <Button
      variant="link"
      size="sm"
      className="mb-2 gap-1 px-0 md:px-4"
      onClick={() => void goBack()}
    >
      <ChevronRight className="h-4 w-4 stroke-1" />
      بازگشت
    </Button>
  );
}
