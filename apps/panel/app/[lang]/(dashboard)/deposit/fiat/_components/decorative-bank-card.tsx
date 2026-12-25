"use client";

import React from "react";
import { Copy } from "lucide-react";

import { cn } from "@nargold/uikit";

interface CopyableInfoRowProps {
  label: string;
  value: string;
  onCopy?: () => void;
  copyable?: boolean;
}

export function CopyableInfoRow({ label, value, onCopy, copyable = true }: CopyableInfoRowProps) {
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- mouse convenience only; the copy button inside is the keyboard control
    <div
      onClick={() => {
        if (copyable && onCopy) {
          onCopy();
        }
      }}
      className={cn(
        "flex h-8 w-full items-center justify-between gap-2 rounded-lg bg-neutral-300 px-2 py-1.5 backdrop-blur-sm transition-colors dark:bg-neutral-800",
        copyable && "cursor-pointer",
      )}
    >
      <div className="flex shrink-0 items-center gap-2 gap-y-2">
        {copyable ? (
          <button
            type="button"
            aria-label={`کپی ${label}`}
            onClick={(event) => {
              event.stopPropagation();
              onCopy?.();
            }}
            className="inline-flex size-4 items-center justify-center text-foreground transition-opacity hover:opacity-70"
          >
            <Copy className="size-4" />
          </button>
        ) : null}
        <span className="text-xs font-medium text-foreground">{label}</span>
      </div>
      <p
        className={cn(
          "min-w-0 flex-1 truncate text-left text-xs text-foreground",
          copyable && "font-mono",
        )}
        dir="ltr"
      >
        {value}
      </p>
    </div>
  );
}
