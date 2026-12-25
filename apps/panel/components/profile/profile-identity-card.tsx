"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, CircleUser, ShieldCheck } from "lucide-react";

import { KYCLevelType } from "@nargold/data";
import { Skeleton } from "@nargold/uikit";
import { formatPhoneNumberForDisplay } from "@nargold/utils";

import { useProfileUser } from "./use-profile-user";

export function ProfileIdentityCard() {
  const { apiUser, kycLevel, isLoading } = useProfileUser();

  const fallbackName = [apiUser?.first_name, apiUser?.last_name].filter(Boolean).join(" ").trim();
  const displayName =
    apiUser?.first_name && apiUser?.last_name
      ? `${apiUser.first_name} ${apiUser.last_name}`
      : (fallbackName ?? "حساب کاربری");
  const phoneNumber = apiUser?.phone_number
    ? formatPhoneNumberForDisplay(apiUser.phone_number)
    : undefined;

  if (isLoading) {
    return (
      <div className="relative flex flex-col gap-4 overflow-hidden rounded-2xl bg-primary-foreground p-4">
        <div className="relative z-1 flex items-center justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <Skeleton className="h-6 w-6 rounded-full" />
            <div className="flex min-w-0 flex-col gap-1">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="mt-0.5 h-4 w-12 rounded-full" />
            </div>
          </div>
          <Skeleton className="h-4 w-4 rounded-full" />
        </div>
        {/* Matches the real bottom status panel: rounded-xl p-4 with a
            24px icon + text row (~56px total), not a thin pill. */}
        <div className="flex items-center gap-2 rounded-xl bg-background/40 p-4">
          <Skeleton className="h-6 w-6 rounded-full" />
          <Skeleton className="h-4 w-16 rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col gap-4 overflow-hidden rounded-2xl bg-background p-4">
      <Image
        alt=""
        src="/assets/images/profile/info/profile-info-background-low.webp"
        width={1248}
        height={608}
        loading="eager"
        className="absolute bottom-0 left-0 z-0 h-full w-full object-fill"
      />
      {/* ---content-- */}
      {kycLevel === KYCLevelType.ONE ? (
        <>
          <Link href="/profile/info" className="relative z-1 flex items-center justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <CircleUser className="h-6 w-6 shrink-0 text-amber-700" />
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate text-sm font-semibold text-amber-900">{displayName}</span>
                {phoneNumber && (
                  <span className="truncate text-xs text-amber-700">{phoneNumber}</span>
                )}
              </div>
            </div>
            <ChevronLeft className="h-4 w-4 shrink-0 stroke-1 text-amber-900" />
          </Link>

          <div className="relative z-20 flex items-center gap-2 rounded-xl bg-background/40 p-4 backdrop-blur-xs">
            <ShieldCheck className="h-6 w-6 text-green-500" />
            <div className="text-xs font-medium text-green-500">تایید شده</div>
          </div>
        </>
      ) : (
        <Link
          href="/verification/level1/info"
          className="z- relative flex w-full flex-col items-center"
        >
          <CircleUser className="h-6 w-6 shrink-0 text-amber-700" />
          <div className="mt-4 text-center text-base font-bold text-amber-900">اطلاعات کاربری</div>
          <div className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-background/40 py-2 backdrop-blur-xs">
            <div className="text-xs font-semibold text-foreground"> احراز هویت تکمیل نشده</div>
          </div>
        </Link>
      )}

      {/* <div className="z-0 absolute -bottom-[144px] -left-[144px] bg-brand w-[202px] h-[202px] rounded-full blur-3xl" />
      <div className="z-0 absolute -bottom-[104px] -right-[172px] bg-brand w-[202px] h-[202px] rounded-full blur-3xl" /> */}
    </div>
  );
}
