"use client";

import { Fragment } from "react";
import Link from "next/link";

import {
  AddUserIocn,
  cn,
  DeliveryHandIcon,
  GoldsIcon,
  MoneyPaperDownloadIcon,
  MoneyPaperUploadIcon,
  ReceiptBillTimeIcon,
} from "@nargold/uikit";

import { FeatureBadge, FeatureGate } from "@/components/features";
import { useFeatures, type FeatureKey } from "@/lib/features";
import { useInteractionPrefetch } from "@/lib/navigation/prefetch";

interface QuickAction {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  isDisabled?: boolean;
  /** Feature toggle gating this action; undefined = always shown. */
  feature?: FeatureKey;
  badge?: string;
}

const QUICK_ACTIONS: Array<QuickAction> = [
  {
    key: "trade",
    label: "خرید و فروش",
    icon: GoldsIcon,
    href: "/trade",
    feature: "TRADE",
  },
  {
    key: "deposit",
    label: "واریز",
    icon: MoneyPaperDownloadIcon,
    href: "/deposit/fiat",
    feature: "DEPOSIT_FIAT",
  },
  {
    key: "withdraw",
    label: "برداشت",
    icon: MoneyPaperUploadIcon,
    href: "/withdraw/fiat",
    feature: "WITHDRAWAL_FIAT",
  },
  {
    key: "physical-delivery",
    label: "تحویل فیزیکی",
    icon: DeliveryHandIcon,
    href: "/redeem-assets",
    feature: "REDEEM",
  },
  {
    key: "support",
    label: "پشتیبانی",
    icon: ReceiptBillTimeIcon,
    href: "?support=true",
    isDisabled: true,
    feature: "SUPPORT",
  },
  {
    key: "invite",
    label: "دعوت دوستان",
    icon: AddUserIocn,
    href: "/referral",
    feature: "REFERRAL",
  },
];

const QuickActions = () => {
  const { data } = useFeatures();
  const prefetchRoute = useInteractionPrefetch();

  return (
    <div className="mt-6 grid w-full grid-cols-3 gap-2 lg:flex lg:gap-4">
      {QUICK_ACTIONS.map((item) => {
        const Icon = item.icon;
        const feature =
          data && item.feature && item.feature in data ? data[item.feature] : undefined;
        const disabled = feature?.displayType === "DISABLED";
        const hidden = feature?.displayType === "HIDDEN";

        const renderCard = () =>
          hidden ? null : (
            <Link
              href={item.href}
              aria-disabled={disabled}
              onMouseEnter={() => prefetchRoute(item.href)}
              onTouchStart={() => prefetchRoute(item.href)}
              className={cn(
                "relative flex flex-col items-center justify-center gap-y-2 rounded-lg border border-muted/40 bg-primary-foreground p-4 lg:border-none lg:bg-background",
                "lg:min-w-0 lg:flex-1", // NEW: let flex children share space evenly, and allow shrinking
                disabled && "pointer-events-none",
              )}
            >
              {/* ---main-content--- */}
              <Icon className={cn("h-8 w-8 text-brand", disabled && "opacity-40")} />
              <div className={cn("text-xs font-medium text-foreground", disabled && "opacity-40")}>
                {item.label}
              </div>

              {feature?.badge && (
                <FeatureBadge className="absolute -top-2 -left-2" badge={feature.badge} />
              )}
            </Link>
          );

        if (!item.feature) {
          return <Fragment key={item.key}>{renderCard()}</Fragment>;
        }

        return (
          <FeatureGate key={item.key} feature={item.feature}>
            {() => renderCard()}
          </FeatureGate>
        );
      })}
    </div>
  );
};

export default QuickActions;
