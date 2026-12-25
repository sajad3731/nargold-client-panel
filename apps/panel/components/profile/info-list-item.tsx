"use client";

import React from "react";
import { Plus, SquarePen } from "lucide-react";

import { Button, cn } from "@nargold/uikit";

interface InfoListItemProps {
  label: string;
  value: string;
  /** If provided, shows an edit button that fires this callback. */
  onEdit?: () => void;
  className?: string;
  /** If true, value can wrap to multiple lines */
  multiline?: boolean;
  /** Optional badge rendered beside the edit icon. */
  editBadgeLabel?: string;
  /** Renders the edit affordance disabled (e.g. feature-toggled off). */
  editDisabled?: boolean;
}

/**
 * Row used across /profile/info (readonly) and /profile/info (editable).
 */
export const InfoListItem = React.memo(function InfoListItem({
  label,
  value,
  onEdit,
  className,
  multiline = false,
  editBadgeLabel,
  editDisabled = false,
}: InfoListItemProps) {
  return (
    <div
      className={cn("flex items-center gap-3 border-b border-border py-6 last:border-0", className)}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-xs font-semibold text-foreground">{label}</span>
        <span
          className={cn("text-xs font-medium text-muted-foreground", !multiline && "truncate")}
          title={!multiline ? value : undefined}
        >
          {value}
        </span>
      </div>
      {!value && onEdit && (
        <Button
          type="button"
          variant="ghost"
          className="shrink-0 text-muted-foreground"
          disabled={editDisabled}
          aria-disabled={editDisabled || undefined}
          onClick={editDisabled ? undefined : onEdit}
        >
          <Plus className="h-4 w-4 text-muted-foreground" />
          افزودن
        </Button>
      )}
      {value && onEdit ? (
        <div className="flex shrink-0 items-center gap-2">
          {editBadgeLabel && (
            <span className="rounded-full bg-brand px-2 py-1 text-xs leading-none font-medium text-black">
              {editBadgeLabel}
            </span>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            disabled={editDisabled}
            aria-disabled={editDisabled || undefined}
            onClick={editDisabled ? undefined : onEdit}
          >
            <SquarePen className="h-4 w-4 text-muted-foreground" />
            <span className="sr-only">ویرایش {label}</span>
          </Button>
        </div>
      ) : (
        <span
          className={cn("text-xs font-medium text-muted-foreground", !multiline && "truncate")}
          title={!multiline ? value : undefined}
        >
          {value}
        </span>
      )}
    </div>
  );
});
