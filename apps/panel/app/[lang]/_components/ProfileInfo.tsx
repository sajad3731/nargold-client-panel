"use client";

import Link from "next/link";
import { ChevronLeft, User } from "lucide-react";

import faPanel from "@nargold/i18n/locales/fa/panel.json";

import { useKycLevelOneStatus } from "@/lib/kyc";

const ProfileInfo = () => {
  const { fullName, phoneNumber, status } = useKycLevelOneStatus();
  const isApproved = status === "approved";
  return (
    <Link href="/profile/info" className="flex w-full items-center justify-between">
      <div className="flex items-center gap-x-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand">
          <User className="h-6 w-6 stroke-1 text-background" />
        </div>
        <div>
          <div className="text-base font-medium text-primary">
            {isApproved ? fullName : "حساب کاربری"}
          </div>
          {isApproved && (
            <div className="mt-1 text-xs font-medium text-muted-foreground">{phoneNumber}</div>
          )}
          {status === "pending" && (
            <div className="mt-1 text-xs font-medium text-amber-600">
              {faPanel.verification.level1.pending.badge}
            </div>
          )}
        </div>
      </div>
      <ChevronLeft className="h-4 w-4 text-muted-foreground" />
    </Link>
  );
};

export default ProfileInfo;
