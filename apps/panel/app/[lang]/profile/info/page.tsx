"use client";

import React, { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCheck, ChevronLeft, CircleUser, Clock, ShieldAlert } from "lucide-react";

import { getApiRouterTypeUSERGetUserQueryKey, KYCLevelType } from "@nargold/data";
import faPanel from "@nargold/i18n/locales/fa/panel.json";
import { Button, Skeleton } from "@nargold/uikit";

import { FeatureGate } from "@/components/features";
import { InfoListItem } from "@/components/profile";
import {
  ChangeAddressModal,
  ChangeEmailModal,
  ChangePhoneModal,
} from "@/components/profile/modals";
import { useInvalidateAfterKyc } from "@/lib/api";
import { useKycLevelOneStatus } from "@/lib/kyc";

export default function ProfileInfoPage() {
  const queryClient = useQueryClient();
  const {
    userUuid,
    apiUser,
    fullName,
    phoneNumber,
    phoneNumberRaw,
    email,
    nationalCode,
    birthday,
    isLoading,
    kycLevel,
    emailVerificationStatusType,
    status: kycStatus,
    resultHref,
  } = useKycLevelOneStatus();
  const isKycPending = kycStatus === "pending";
  const pendingCopy = faPanel.verification.level1.pending;

  let kycStatusRow: React.ReactNode;
  if (kycLevel !== KYCLevelType.BASIC) {
    kycStatusRow = (
      <div className="flex w-full items-center justify-center gap-x-1">
        <CheckCheck className="h-4 w-4 text-success" />
        <div className="text-sm font-medium text-foreground">احراز هویت تایید شده</div>
      </div>
    );
  } else if (isKycPending) {
    kycStatusRow = (
      <div className="flex w-full items-center justify-center gap-x-1">
        <Clock className="h-4 w-4 text-amber-600" />
        <div className="text-sm font-medium text-amber-600">{pendingCopy.badge}</div>
      </div>
    );
  } else {
    kycStatusRow = (
      <span className="mx-auto text-center text-xs font-medium text-muted-foreground">
        احراز هویت پایه تکمیل نشده
      </span>
    );
  }

  const [changePhoneOpen, setChangePhoneOpen] = useState(false);
  const [changeAddressOpen, setChangeAddressOpen] = useState(false);
  const [changeEmailOpen, setChangeEmailOpen] = useState(false);

  const invalidateUser = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: getApiRouterTypeUSERGetUserQueryKey(userUuid),
    });
  }, [queryClient, userUuid]);

  // Changing the address goes through the KYC address endpoint, so it can move
  // the user's level and with it the ceilings and restrictions — not just the
  // user record the other two modals touch.
  const invalidateAfterKyc = useInvalidateAfterKyc();

  const openPhone = useCallback(() => setChangePhoneOpen(true), []);
  const openEmail = useCallback(() => setChangeEmailOpen(true), []);
  const unverifiedEmailLabel =
    apiUser?.email && emailVerificationStatusType === "PENDING" ? "تایید نشده" : undefined;

  return (
    <div className="mx-auto flex w-[calc(100vw-32px)] flex-col gap-4 lg:max-w-[360px]!">
      <div className="flex w-full flex-col gap-3">
        <div className="relative flex flex-col gap-4 overflow-hidden rounded-xl bg-background p-4">
          <Image
            alt=""
            src="/assets/images/profile/info/profile-info-background-low.webp"
            width={1248}
            height={608}
            loading="eager"
            className="absolute bottom-0 left-0 z-1 w-full object-cover"
          />
          {/* ---content---- */}
          <div className="relative z-2 flex min-w-0 flex-col items-center gap-4">
            <CircleUser className="h-6 w-6 shrink-0 text-amber-700" />
            <div className="flex min-w-0 flex-col gap-1">
              <span className="truncate text-lg font-bold text-amber-900">
                {fullName || "اطلاعات کاربری"}
              </span>
            </div>
            <div className="relative z-10 flex w-full justify-between rounded-lg bg-background/60 px-3 py-2">
              {kycStatusRow}
            </div>
          </div>
        </div>
        {/* {kycLevel !== KYCLevelType.BASIC && <KycStatusCard />} */}
      </div>

      {kycLevel === KYCLevelType.BASIC ? (
        <div className="relative mx-auto my-auto flex h-full min-h-[50vh] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-lg bg-background py-8 text-center lg:min-h-0 lg:max-w-[180px]">
          {isKycPending ? (
            <Clock className="h-10 w-10 stroke-1 text-amber-600" />
          ) : (
            <ShieldAlert className="h-10 w-10 stroke-1 text-muted-foreground" />
          )}
          <div className="flex min-w-0 flex-col items-center gap-1">
            <p className="text-xs font-semibold text-foreground">
              {isKycPending ? pendingCopy.badge : "نیاز به احراز هویت"}
            </p>
            <p className="text-xs font-medium text-muted-foreground">
              {isKycPending
                ? pendingCopy.profileDescription
                : "شما برای دسترسی به این بخش نیاز به احراز هویت دارید."}
            </p>
          </div>
          <Button className="mx-auto flex gap-1" size="sm" variant="secondary" asChild>
            <Link href={isKycPending ? resultHref : "/verification/level1/info"}>
              {isKycPending ? pendingCopy.viewStatus : "شروع احراز هویت"}
              <ChevronLeft className="h-4 w-4 stroke-1 text-foreground" />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="flex w-full flex-col gap-6" dir="rtl">
          <div>
            {isLoading ? (
              <div className="flex flex-col gap-3">
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </div>
            ) : (
              <>
                <InfoListItem label="کد ملی" value={nationalCode} />
                <InfoListItem label="تاریخ تولد" value={birthday} />
                <InfoListItem label="شماره همراه" value={phoneNumber} onEdit={openPhone} />
                <FeatureGate feature="PROFILE_EMAIL">
                  {({ displayType, badge }) => (
                    <InfoListItem
                      label="ایمیل"
                      value={email}
                      onEdit={openEmail}
                      editDisabled={displayType === "DISABLED"}
                      editBadgeLabel={
                        displayType === "DISABLED" ? badge?.text : unverifiedEmailLabel
                      }
                    />
                  )}
                </FeatureGate>
                {/* <InfoListItem
                  label="محل سکونت"
                  value={address}
                  onEdit={openAddress}
                  multiline
                /> */}
              </>
            )}
          </div>

          <ChangePhoneModal
            open={changePhoneOpen}
            onOpenChange={setChangePhoneOpen}
            currentPhone={phoneNumberRaw || apiUser?.phone_number || ""}
            userUuid={userUuid}
            onSuccess={invalidateUser}
          />
          <ChangeAddressModal
            open={changeAddressOpen}
            onOpenChange={setChangeAddressOpen}
            userUuid={userUuid}
            onSuccess={invalidateAfterKyc}
          />
          <ChangeEmailModal
            open={changeEmailOpen}
            onOpenChange={setChangeEmailOpen}
            userUuid={userUuid}
            currentEmail={apiUser?.email ?? ""}
            onSuccess={invalidateUser}
          />
        </div>
      )}
    </div>
  );
}
