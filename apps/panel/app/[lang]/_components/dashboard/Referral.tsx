"use client";

import React from "react";
import { Copy, Gift, Share2 } from "lucide-react";
import { toast } from "sonner";

import {
  getApiRouterTypeREFERRALGetReferralConfigQueryKey,
  KYCLevelType,
  useApiRouterTypeREFERRALGetReferralConfig,
} from "@nargold/data";
import { Button, Skeleton } from "@nargold/uikit";

import { useProfileUser } from "@/components/profile";
import { buildReferralInviteLink } from "@/lib/referrals/invite-link";

const Referral = () => {
  const { userUuid, kycLevel } = useProfileUser();
  // Compact layout when KYC card shares the row (ZEROTH users).
  const isShrunk = kycLevel === KYCLevelType.ZEROTH;

  const referralConfigQuery = useApiRouterTypeREFERRALGetReferralConfig(userUuid, {
    query: {
      queryKey: getApiRouterTypeREFERRALGetReferralConfigQueryKey(userUuid),
      enabled: !!userUuid,
    },
  });

  const referralConfig =
    referralConfigQuery.data?.status === 200 ? referralConfigQuery.data.data : null;
  const referCode = referralConfig?.refer_code ?? "";
  const inviteLink = buildReferralInviteLink(referCode, referralConfig?.invite_link);
  const isLoading = referralConfigQuery.isLoading;

  const handleCopyCode = async () => {
    if (!referCode) {
      toast.error("کد دعوت در دسترس نیست.");
      return;
    }

    try {
      await navigator.clipboard.writeText(referCode);
      toast.success("کد دعوت کپی شد.");
    } catch {
      toast.error("کپی کد دعوت ناموفق بود.");
    }
  };

  const handleShareLink = async () => {
    if (!inviteLink) {
      toast.error("لینک دعوت در دسترس نیست.");
      return;
    }

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          url: inviteLink,
          title: "دعوت دوستان",
          text: "با لینک دعوت من در نارگلد عضو شو.",
        });
        return;
      } catch {
        // Ignore share cancel and fallback to copy.
      }
    }

    try {
      await navigator.clipboard.writeText(inviteLink);
      toast.success("لینک دعوت کپی شد.");
    } catch {
      toast.error("اشتراک گذاری لینک ناموفق بود.");
    }
  };
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-muted bg-card p-4 lg:flex-row lg:items-center lg:border-none lg:p-6">
      <div>
        <div className="flex items-center gap-x-2">
          <Gift className="h-6 w-6 text-muted-foreground" />
          <div className="text-sm font-medium text-foreground">دعوت از دوستان</div>
        </div>
        <div
          className={`mt-4 text-xs font-normal text-muted-foreground lg:mt-2 lg:pr-8 ${isShrunk ? "max-w-[220px] pr-0!" : ""}`}
        >
          از دوستان خود دعوت کنید به نارگلد بپیوندند.
        </div>
      </div>
      <div className={`mt-4 flex gap-2 lg:mt-0 ${isShrunk ? "flex-col gap-y-2" : ""}`}>
        {!isLoading ? (
          <Button
            onClick={handleCopyCode}
            disabled={!referCode}
            variant="secondary"
            size="sm"
            className={isShrunk ? "" : "flex-1 gap-2"}
          >
            <Copy className="h-4 w-4" />
            کپی کد دعوت
          </Button>
        ) : (
          <Skeleton className={isShrunk ? "h-9 w-[140px]" : "h-9 flex-1"} />
        )}
        {!isLoading ? (
          <Button
            onClick={handleShareLink}
            disabled={!inviteLink}
            variant="secondary"
            size="sm"
            className={isShrunk ? "" : "flex-1 gap-2"}
          >
            <Share2 className="h-4 w-4" />
            اشتراک گذاری لینک
          </Button>
        ) : (
          <Skeleton className={isShrunk ? "h-9 w-[140px]" : "h-9 flex-1"} />
        )}
      </div>
    </div>
  );
};

export default Referral;
