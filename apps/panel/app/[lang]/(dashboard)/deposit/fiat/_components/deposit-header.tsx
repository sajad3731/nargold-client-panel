"use client";

import React from "react";
import { ChevronRight, CircleHelp } from "lucide-react";

import { Button } from "@nargold/uikit";

interface DepositHeaderProps {
  onBack: () => void;
  onHelp?: () => void;
  showHelp?: boolean;
  showBack?: boolean;
}

export function DepositHeader({
  onBack,
  onHelp,
  showHelp = true,
  showBack = true,
}: DepositHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 px-4 py-3 md:px-0" dir="rtl">
      {showBack ? (
        <Button
          variant="ghost"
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
          className="size-9 text-muted-foreground"
          onClick={onHelp}
          disabled={!onHelp}
        >
          <CircleHelp className="size-5!" />
        </Button>
      ) : (
        <span className="size-9" aria-hidden />
      )}
    </div>
  );
}
