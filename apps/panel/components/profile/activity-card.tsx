"use client";

import React from "react";
import { ChevronLeft } from "lucide-react";

import type { UserEventOutputDTOV1 } from "@nargold/data";
import { formatDate } from "@nargold/utils";

const EVENT_TYPE_LABELS: Record<string, string> = {
  ACTIVATE: "فعال‌سازی حساب",
  INACTIVATE: "غیرفعال‌سازی حساب",
  BLOCK: "مسدود کردن حساب",
  CHANGE_INFO: "تغییر اطلاعات",
  KYC_Level_UP: "ارتقاء سطح احراز هویت",
  KYC_Level_DOWN: "کاهش سطح احراز هویت",
  CHANGE_PASSWORD: "تغییر رمز عبور",
  FORGET_PASSWORD: "فراموشی رمز عبور",
  CHANGE_EMAIL_REQUESTED: "درخواست تغییر ایمیل",
  ENABLE_TWO_FACTOR: "فعال‌سازی احراز دو مرحله‌ای",
  DISABLE_TWO_FACTOR: "غیرفعال‌سازی احراز دو مرحله‌ای",
  INQUIRY_BANK_INFO: "استعلام اطلاعات بانکی",
  INQUIRY_IDENTITY_INFO: "استعلام هویت",
  INQUIRY_POSTAL_CODE_INFO: "استعلام کدپستی",
  ASSESS_CONSENT_DOCUMENT: "بررسی سند رضایت",
  ASSESS_NATIONAL_CARD_IMAGE: "بررسی تصویر کارت ملی",
  CHANGE_PHONE_NUMBER: "تغییر شماره تلفن",
  CHANGE_EMAIL_VERIFIED: "تأیید تغییر ایمیل",
};

interface ActivityCardProps {
  event: UserEventOutputDTOV1;
  onClick?: () => void;
}

export const getEventTypeLabel = (eventType: string) => EVENT_TYPE_LABELS[eventType] ?? eventType;

export const ActivityCard = React.memo(function ActivityCard({
  event,
  onClick,
}: ActivityCardProps) {
  const label = event.event_meta.title;

  const content = (
    <div
      dir="rtl"
      className="flex items-center justify-between gap-3 border-b border-border py-3 last:border-0"
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="text-sm text-muted-foreground">{formatDate(event.created_at)}</span>
      </div>
      <ChevronLeft className="h-4 w-4 stroke-1 text-muted-foreground" />
    </div>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="w-full text-right">
        {content}
      </button>
    );
  }

  return content;
});
