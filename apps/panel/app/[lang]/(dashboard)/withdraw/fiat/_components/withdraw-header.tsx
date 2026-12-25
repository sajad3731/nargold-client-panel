"use client";

import React from "react";
import { ChevronRight, CircleHelp } from "lucide-react";

import { Button } from "@nargold/uikit";

interface WithdrawHeaderProps {
  onBack: () => void;
  onHelp?: () => void;
  showHelp?: boolean;
  showBack?: boolean;
}

export function WithdrawHeader({
  onBack,
  onHelp,
  showHelp = true,
  showBack = true,
}: WithdrawHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 px-4 py-3 md:px-0" dir="rtl">
      {showBack ? (
        <Button
          variant="link"
          size="sm"
          className="gap-1 px-0 text-muted-foreground"
          onClick={onBack}
        >
          <ChevronRight className="size-4 stroke-1" />
          بازگشت
        </Button>
      ) : (
        <span aria-hidden />
      )}

      {showHelp ? (
        <Button
          variant="ghost"
          size="icon"
          aria-label="راهنما"
          className="size-6 text-muted-foreground"
          onClick={onHelp}
          disabled={!onHelp}
        >
          <CircleHelp size={40} />
        </Button>
      ) : (
        <span className="size-9" aria-hidden />
      )}
    </div>
  );
}
