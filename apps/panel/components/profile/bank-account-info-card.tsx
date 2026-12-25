"use client";

import React from "react";
import Image from "next/image";
import { Plus, Trash2 } from "lucide-react";

import { Button, cn, Spinner } from "@nargold/uikit";
import { digitsOnly } from "@nargold/utils";

import { FeatureButton } from "@/components/features";
import { RemoteLogoImage } from "@/components/remote-logo-image";

interface BankAccountInfoCardProps {
  bankName: string;
  bankLogoUrl: string | null | undefined;
  cardNumber: string | null | undefined;
  shebaNumber: string | null | undefined;
  showDelete?: boolean;
  onDelete?: () => void;
  onAddCard?: () => void;
  isDeleting?: boolean;
  selected?: boolean;
  className?: string;
}

function formatCardNumber(cardNumber: string | null | undefined): string {
  if (!cardNumber) return "";
  const digits = digitsOnly(String(cardNumber));
  return (digits.match(/.{1,4}/g) ?? []).join(" - ");
}

function formatSheba(sheba: string | null | undefined): string {
  if (!sheba) return "";
  const value = String(sheba).replace(/^IR/i, "").replace(/\s/g, "");
  return `IR${value}`;
}

/**
 * Bank account information card with bank logo, name, card number, and sheba.
 *
 * Visual design: Figma node 4035:5066 (Deposit) and 281:27529 (Profile).
 * - When `cardNumber` is present, shows the full layout with both card and sheba.
 * - When only `shebaNumber` is present, hides the card row and shows an
 *   "افزودن شماره کارت" button so the user can add a card to the account.
 * - Bottom-right corner uses the bank logo as a blurred background accent.
 * - Pass `showDelete` to render a destructive trash button in the top-left.
 */
export const BankAccountInfoCard = React.memo(function BankAccountInfoCard({
  bankName,
  bankLogoUrl,
  cardNumber,
  shebaNumber,
  showDelete = false,
  onDelete,
  onAddCard,
  isDeleting = false,
  selected = false,
  className,
}: BankAccountInfoCardProps) {
  const cardDisplay = formatCardNumber(cardNumber);
  const shebaDisplay = formatSheba(shebaNumber);
  const hasCard = cardDisplay.length > 0;

  return (
    <div
      dir="rtl"
      className={cn(
        "relative isolate min-h-[148px] overflow-hidden rounded-2xl bg-primary-foreground text-card-foreground transition-shadow",
        // iOS Safari ignores overflow-hidden when clipping a blurred child, so
        // the blurred bank logo bleeds past the rounded corner without this.
        "mask-[linear-gradient(#000_0_0)] [-webkit-mask-image:linear-gradient(#000_0_0)] [clip-path:inset(0_round_1rem)]",
        selected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
        className,
      )}
    >
      {bankLogoUrl ? (
        <div
          aria-hidden
          className="pointer-events-none absolute -right-12 -bottom-12 z-0 size-44 opacity-60 blur-2xl saturate-150 select-none"
        >
          <Image
            src={bankLogoUrl}
            alt=""
            fill
            sizes="176px"
            className="object-contain"
            unoptimized
          />
        </div>
      ) : null}

      {showDelete && onDelete ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="حذف حساب"
          disabled={isDeleting}
          onClick={(event) => {
            event.stopPropagation();
            onDelete();
          }}
          className="absolute top-2 left-2 z-20 size-8 text-muted-foreground"
        >
          {isDeleting ? <Spinner className="size-4" /> : <Trash2 className="size-4" />}
        </Button>
      ) : null}

      <div className="relative z-10 flex h-full min-h-[148px] flex-col items-center justify-between gap-3 px-6 pt-4 pb-6">
        <div
          className={cn(
            "flex items-center justify-center gap-2",
            showDelete && onDelete && "ml-auto",
          )}
        >
          <RemoteLogoImage src={bankLogoUrl} alt={bankName} size={20} fallbackText={bankName} />
          <p className="text-sm leading-5 font-bold text-foreground">{bankName}</p>
        </div>

        {hasCard && (
          <p
            dir="ltr"
            className="w-full rounded-lg bg-white/30 p-2 text-center text-base leading-6 font-bold tracking-wider text-foreground"
          >
            {cardDisplay}
          </p>
        )}
        {!hasCard && onAddCard && (
          <FeatureButton
            feature="PROFILE_BANK_CARD"
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-lg"
            onClick={(event) => {
              event.stopPropagation();
              onAddCard();
            }}
          >
            <Plus className="size-4" />
            افزودن شماره کارت
          </FeatureButton>
        )}

        {shebaDisplay ? (
          <p
            dir="ltr"
            className="text-xs leading-4 font-normal tracking-wider text-muted-foreground"
          >
            {shebaDisplay}
          </p>
        ) : null}
      </div>
    </div>
  );
});
