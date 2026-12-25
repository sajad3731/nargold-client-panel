import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, Clock, ShieldAlert } from "lucide-react";

import faPanel from "@nargold/i18n/locales/fa/panel.json";
import { Button } from "@nargold/uikit";

import { LEVEL_ONE_RESULT_PENDING_HREF } from "@/lib/kyc";

interface KycCardProps {
  /** `pending` = level-1 submission under review; `none` = not started. */
  status: "none" | "pending";
}

const KycCard = ({ status }: KycCardProps) => {
  const isPending = status === "pending";
  const pendingCopy = faPanel.verification.level1.pending;

  return (
    <Link
      href={isPending ? LEVEL_ONE_RESULT_PENDING_HREF : "/verification/level1/info"}
      className="backdrop-[30px] relative flex w-full items-center justify-between overflow-hidden rounded-2xl bg-brand/10 p-4 lg:h-full lg:px-6 lg:py-0"
    >
      <Image
        alt=""
        src="/assets/images/dashboard/dashboard-kyc-card-bg-image.webp"
        width={2032}
        height={480}
        loading="eager"
        className="absolute top-0 left-0 z-1 h-full w-full object-cover"
      />
      {/* --content---- */}
      <div className="relative z-2 flex items-center gap-x-4">
        {isPending ? (
          <Clock className="h-6 w-6 text-amber-600" />
        ) : (
          <ShieldAlert className="h-6 w-6 text-muted-foreground" />
        )}
        <div className="flex flex-col gap-y-2">
          <div className="text-xs font-semibold text-foreground">احراز هویت</div>
          {isPending ? (
            <div className="w-fit rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-600">
              {pendingCopy.cardSubtitle}
            </div>
          ) : (
            <div className="text-xs font-medium text-muted-foreground">سطح پایه</div>
          )}
        </div>
      </div>
      <Button variant="ghost" className="px-0 hover:bg-transparent">
        {isPending ? pendingCopy.viewStatus : "تکمیل احراز هویت"}{" "}
        <ChevronLeft className="h-4 w-4" />
      </Button>
    </Link>
  );
};

export default KycCard;
