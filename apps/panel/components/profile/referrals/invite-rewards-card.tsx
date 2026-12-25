"use client";

import React, { useCallback, useState } from "react";
import { Copy, Share2 } from "lucide-react";
import { toast } from "sonner";

import { Button, cn, Skeleton } from "@nargold/uikit";

import { ThemedImage } from "@/app/[lang]/_components/themed-image";

import { SharePosterDrawer } from "./share-poster-drawer";

interface InviteRewardsCardProps {
  referCode: string;
  inviteLink: string;
  isLoading: boolean;
  className?: string;
}

const STEPS: ReadonlyArray<{
  digit: string;
  title: string;
  description: string;
}> = [
  {
    digit: "۱",
    title: "اشتراک گذاری",
    description: "لینک یا کد دعوت را برای دوستانتان بفرستید.",
  },
  {
    digit: "۲",
    title: "ثبت نام",
    description: "دوستانتان با لینک یا کد دعوت ثبت نام می‌کنند.",
  },
  {
    digit: "۳",
    title: "پاداش",
    description: "به ازای ثبت نام و معامله شما پاداش دریافت می‌کنید.",
  },
];

export const InviteRewardsCard = React.memo(function InviteRewardsCard({
  referCode,
  inviteLink,
  isLoading,
  className,
}: InviteRewardsCardProps) {
  const [isPosterDrawerOpen, setIsPosterDrawerOpen] = useState(false);

  const handleCopy = useCallback(async (value: string, successMessage: string) => {
    if (!value) {
      toast.error("در دسترس نیست.");
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      toast.success(successMessage);
    } catch {
      toast.error("کپی ناموفق بود.");
    }
  }, []);

  const handleShareLink = useCallback(async () => {
    if (!inviteLink) {
      toast.error("لینک دعوت در دسترس نیست.");
      return;
    }

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          url: inviteLink,
          title: "دعوت دوستان به نارگلد",
          text: "با لینک دعوت من در نارگلد عضو شو و تا ۲۰ تتر پاداش بگیر.",
        });
        return;
      } catch (error) {
        const isAbort = error instanceof DOMException && error.name === "AbortError";
        if (isAbort) return;
      }
    }

    try {
      await navigator.clipboard.writeText(inviteLink);
      toast.success("لینک دعوت کپی شد.");
    } catch {
      toast.error("اشتراک‌گذاری لینک ناموفق بود.");
    }
  }, [inviteLink]);

  return (
    <section dir="rtl" className={cn("rounded-3xl", className)}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
        <RewardsPanel />

        <div className="flex flex-col gap-4 rounded-2xl border border-muted p-4 lg:w-[286px] lg:shrink-0">
          <CodeField
            label="کد دعوت"
            value={referCode}
            isLoading={isLoading}
            onCopy={() => handleCopy(referCode, "کد دعوت کپی شد.")}
          />
          <CodeField
            label="لینک دعوت"
            value={inviteLink}
            isLoading={isLoading}
            onCopy={() => handleCopy(inviteLink, "لینک دعوت کپی شد.")}
          />

          <Button
            type="button"
            onClick={handleShareLink}
            disabled={isLoading || !inviteLink}
            className="w-full gap-2"
          >
            <Share2 className="h-4 w-4" />
            اشتراک گذاری
          </Button>
          {/* <Button
            type="button"
            variant="secondary"
            onClick={handleOpenPosterDrawer}
            disabled={isLoading || !referCode}
            className="w-full gap-2 lg:hidden"
          >
            <ImageUp className="w-4 h-4" />
            اشتراک گذاری پوستر
          </Button> */}
        </div>
      </div>

      <SharePosterDrawer
        open={isPosterDrawerOpen}
        onOpenChange={setIsPosterDrawerOpen}
        referCode={referCode}
      />
    </section>
  );
});

interface CodeFieldProps {
  label: string;
  value: string;
  isLoading: boolean;
  onCopy: () => void;
}

function CodeField({ label, value, isLoading, onCopy }: CodeFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-foreground">{label}</p>
      <div className="flex w-full flex-row-reverse items-center gap-2 rounded-lg bg-muted/60 p-2 backdrop-blur-sm">
        {isLoading ? (
          <Skeleton className="h-4 flex-1 rounded" />
        ) : (
          <p
            className="min-w-0 flex-1 truncate text-xs font-medium text-foreground"
            title={value}
            dir="ltr"
          >
            {value || "—"}
          </p>
        )}
        <button
          type="button"
          onClick={onCopy}
          disabled={isLoading || !value}
          className="shrink-0 text-foreground transition-opacity hover:opacity-70 disabled:opacity-40"
          aria-label={`کپی ${label}`}
        >
          <Copy className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function RewardsPanel() {
  return (
    <div className="relative min-h-[256px] flex-1 overflow-hidden rounded-2xl border border-muted p-6">
      <div className="absolute top-0 left-0 z-0 h-full w-full bg-brand/10" />
      <ThemedImage
        src="/assets/images/profile/referral/profile-referral-image.webp"
        className="absolute top-0 left-0 z-0 w-full object-cover"
        width={352}
        height={256}
        alt="referral-rewards-background-image"
      />

      <div className="relative flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-bold text-foreground">تا 1 میلی گرم پاداش</p>
          <p className="text-right text-[10px] leading-4 text-muted-foreground">
            به ازای ثبت نام و معامله دوستانتان، پاداش دریافت می‌کنید.
          </p>
        </div>

        <ol className="flex w-full max-w-[288px] flex-col gap-4">
          {STEPS.map((step) => (
            <li key={step.digit} className="flex flex-row-reverse items-center gap-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="text-right text-xs font-semibold text-foreground">{step.title}</p>
                <p className="text-right text-[10px] leading-4 text-muted-foreground">
                  {step.description}
                </p>
              </div>
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted">
                <span className="text-xs font-semibold text-brand">{step.digit}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
