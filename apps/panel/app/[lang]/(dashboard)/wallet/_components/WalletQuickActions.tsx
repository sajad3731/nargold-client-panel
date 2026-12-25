"use client";

import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpLeft, CreditCard, History } from "lucide-react";

import { cn } from "@nargold/uikit";

import { FeatureGate } from "@/components/features";
import type { FeatureKey } from "@/lib/features";
import { useInteractionPrefetch } from "@/lib/navigation/prefetch";

interface WalletQuickAction {
  id: string;
  icon: ReactNode;
  title: string;
  link: string;
  isDisabled: boolean;
  /** Feature toggle gating this action; undefined = always shown. */
  feature?: FeatureKey;
}

const quickActionsList: WalletQuickAction[] = [
  {
    id: "1",
    icon: <ArrowDownLeft className="h-6 w-6 text-brand" />,
    title: "واریز",
    link: "/deposit/fiat",
    isDisabled: false,
    feature: "DEPOSIT_FIAT",
  },
  {
    id: "2",
    icon: <ArrowUpLeft className="h-6 w-6 text-brand" />,
    title: "برداشت",
    link: "/withdraw/fiat",
    isDisabled: false,
    feature: "WITHDRAWAL_FIAT",
  },
  {
    id: "3",
    icon: <History className="h-6 w-6 text-brand" />,
    title: "گزارشات",
    link: "/history?category=deposit",
    isDisabled: false,
  },
  {
    id: "4",
    icon: <CreditCard className="h-6 w-6 text-brand" />,
    title: "کارت‌ها",
    link: "/profile/banks",
    isDisabled: false,
    feature: "PROFILE_BANK",
  },
];

const WalletQuickActions = () => {
  const prefetchRoute = useInteractionPrefetch();
  // Resolve `disabled` from the backend feature state when present, otherwise
  // from the static config so the current UI is unchanged when VISIBLE.
  const renderAction = (item: WalletQuickAction, disabled: boolean) => (
    <Link
      href={item.link}
      className={cn(
        "relative flex flex-1 shrink-0 flex-col items-center gap-y-3",
        disabled && "pointer-events-none cursor-not-allowed",
      )}
      aria-disabled={disabled}
      onClick={disabled ? (e) => e.preventDefault() : undefined}
      onMouseEnter={disabled ? undefined : () => prefetchRoute(item.link)}
      onTouchStart={disabled ? undefined : () => prefetchRoute(item.link)}
    >
      <div className="flex h-11 w-full items-center justify-center rounded-full bg-primary-foreground lg:h-12">
        {item.icon}
      </div>
      {disabled && (
        <div className="top0 absolute z-2 -translate-y-1/2 rounded-full bg-muted px-1 py-0.5 text-sm text-[10px] text-muted-foreground">
          غیرفعال
        </div>
      )}
      <div className="text-center text-xs font-medium text-foreground lg:text-sm">{item.title}</div>
    </Link>
  );

  return (
    <div className="flex w-full items-start gap-x-3">
      {quickActionsList.map((item) => {
        // No feature key → static behavior only.
        if (!item.feature) {
          return <Fragment key={item.id}>{renderAction(item, item.isDisabled)}</Fragment>;
        }
        // FeatureGate: HIDDEN omits the action, DISABLED renders it inert.
        return (
          <FeatureGate key={item.id} feature={item.feature}>
            {({ displayType }) => renderAction(item, item.isDisabled || displayType === "DISABLED")}
          </FeatureGate>
        );
      })}
    </div>
  );
};

export default WalletQuickActions;
