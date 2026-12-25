"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  Eye,
  EyeClosed,
  History,
  Landmark,
  Percent,
  type LucideIcon,
} from "lucide-react";

import {
  CurrencyType,
  useLedgerGetPortfolioStatsNormalized,
  useLedgerListUserAccountsNormalized,
} from "@nargold/data";
import { cn, GoldsIcon, Skeleton, TomanBadgeIcon } from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import { ApiError } from "@/components/api-error";
import { FeatureButton, FeatureGate, FeatureLink } from "@/components/features";
import { useFiatDepositMethodModal } from "@/components/fiat-deposit-method";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useBalanceHidden } from "@/lib/balance-visibility";
import { useFeatureDisabled, type FeatureKey } from "@/lib/features";
import { useInteractionPrefetch } from "@/lib/navigation/prefetch";

/** After normalization the cash (IRR) account is remapped to the TMN code. */
const CASH_CURRENCY_CODE = "TMN";

interface QuickLink {
  key: string;
  title: string;
  href: string;
  icon: LucideIcon;
  feature?: FeatureKey;
}

const QUICK_LINKS: ReadonlyArray<QuickLink> = [
  {
    key: "banks",
    title: "حساب‌های بانکی",
    href: "/profile/banks",
    icon: Landmark,
    feature: "PROFILE_BANK",
  },
  { key: "history", title: "تاریخچه", href: "/history", icon: History },
];

interface Props {
  /** Closes the popover (called before navigating or opening a modal). */
  onClose: () => void;
}

/** Desktop header popover summarizing the user's portfolio. */
export function HeaderAssetsPopover({ onClose }: Props) {
  const { userUuid } = useProfileUser();
  const { isHidden, toggle } = useBalanceHidden();
  // WALLET_PNL gates today's profit/loss percent and amount.
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");
  const { open: openFiatDepositMethodModal } = useFiatDepositMethodModal();
  const prefetchRoute = useInteractionPrefetch();

  const statsQuery = useLedgerGetPortfolioStatsNormalized(userUuid, undefined, {
    query: { enabled: !!userUuid },
  });
  const accountsQuery = useLedgerListUserAccountsNormalized(userUuid, undefined, {
    query: { enabled: !!userUuid },
  });

  const stats = statsQuery.data?.data;
  const changePercent = pnlGated ? undefined : stats?.change_24h_percent;
  const changeAmount = pnlGated ? undefined : stats?.change_24h_amount_irt;
  const changeSign = decimalize(changeAmount ?? changePercent ?? 0);
  // Masked amounts stay neutral so the color doesn't reveal gain vs loss.
  const directionToneClass = changeSign.gt(0)
    ? "text-green-700 dark:text-green-500"
    : "text-red-700 dark:text-red-500";
  const changeToneClass =
    isHidden || changeSign.isZero() ? "text-muted-foreground" : directionToneClass;

  const accounts = accountsQuery.data?.data.accounts ?? [];
  const cashAccount = accounts.find((a) => a.currency.code === CASH_CURRENCY_CODE);
  const goldAccount = accounts.find((a) => a.currency.code === CurrencyType.GOLD18);
  const silverAccount = accounts.find((a) => a.currency.code === CurrencyType.SILVER999);

  const handleDeposit = () => {
    onClose();
    openFiatDepositMethodModal();
  };

  return (
    <div className="flex w-full flex-col gap-2">
      {/* -------summary-card--------------------- */}
      <div className="relative flex items-center justify-between gap-2 overflow-hidden rounded-lg bg-gray-100 p-4 dark:bg-neutral-900">
        <Link
          href="/wallet"
          aria-label="مشاهده کیف پول"
          className="absolute inset-0"
          onClick={onClose}
          onMouseEnter={() => prefetchRoute("/wallet")}
        />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <button
            type="button"
            aria-label="نمایش یا پنهان کردن موجودی"
            aria-pressed={isHidden}
            onClick={toggle}
            className="relative z-10 flex items-center gap-1 text-primary opacity-80 dark:opacity-60"
          >
            <span className="text-xs leading-4 font-normal">ارزش دارایی‌ها</span>
            {isHidden ? <EyeClosed className="size-5" /> : <Eye className="size-5" />}
          </button>

          <div className="flex items-center gap-1">
            {statsQuery.isLoading ? (
              <Skeleton className="h-7 w-28 rounded-full" />
            ) : (
              <StatefulText
                className="text-lg leading-7 font-medium text-foreground"
                isHidden={isHidden}
              >
                {stats?.total_value_irt}
              </StatefulText>
            )}
            <span className="text-xs leading-4 font-medium text-muted-foreground">تومان</span>
          </div>

          <div className="flex items-center gap-[7px]">
            <span className="text-[10px] leading-4 font-normal text-primary opacity-80 dark:opacity-60">
              تغییرات امروز
            </span>
            {statsQuery.isLoading ? (
              <Skeleton className="h-5 w-24 rounded-full" />
            ) : (
              <div className={cn("flex items-center gap-2", changeToneClass)}>
                <div className="flex items-center">
                  <Percent className="size-3" aria-hidden />
                  <StatefulText
                    className="text-sm leading-5 font-normal"
                    showPlusIcon
                    isHidden={isHidden}
                  >
                    {changePercent}
                  </StatefulText>
                </div>
                <div className="flex items-center gap-1">
                  <StatefulText
                    className="text-sm leading-5 font-normal"
                    showPlusIcon
                    isHidden={isHidden}
                  >
                    {changeAmount}
                  </StatefulText>
                  <span className="text-xs leading-4 font-normal">تومان</span>
                </div>
              </div>
            )}
          </div>
        </div>
        <ChevronLeft className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      </div>

      {/* -------asset-rows--------------------- */}
      {accountsQuery.isError ? (
        <ApiError
          className="py-6"
          retryFunction={() => {
            void accountsQuery.refetch();
            void statsQuery.refetch();
          }}
        />
      ) : (
        <div className="flex flex-col gap-1">
          <AssetRow
            icon={<TomanBadgeIcon className="size-6 shrink-0 text-background" />}
            title="کیف پول"
            unit="تومان"
            value={cashAccount?.value_in_irt}
            isHidden={isHidden}
            isLoading={accountsQuery.isLoading}
          />
          <AssetRow
            icon={
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-100">
                <GoldsIcon className="size-[15px] text-amber-500" />
              </span>
            }
            title="موجودی طلا"
            unit="گرم"
            value={goldAccount?.available}
            isHidden={isHidden}
            isLoading={accountsQuery.isLoading}
          />
          <AssetRow
            icon={
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-neutral-100">
                <GoldsIcon className="size-[15px] text-neutral-400" />
              </span>
            }
            title="موجودی نقره"
            unit="گرم"
            value={silverAccount?.available}
            isHidden={isHidden}
            isLoading={accountsQuery.isLoading}
          />
        </div>
      )}

      <div className="border-t border-border" />

      {/* -------quick-links--------------------- */}
      <nav className="flex flex-col gap-1" aria-label="دسترسی سریع دارایی‌ها">
        {QUICK_LINKS.map((item) => {
          const row = (disabled: boolean) => (
            <QuickLinkRow
              item={item}
              disabled={disabled}
              onClick={onClose}
              onMouseEnter={() => prefetchRoute(item.href)}
            />
          );
          return item.feature ? (
            <FeatureGate key={item.key} feature={item.feature}>
              {({ displayType }) => row(displayType === "DISABLED")}
            </FeatureGate>
          ) : (
            <div key={item.key}>{row(false)}</div>
          );
        })}
      </nav>

      {/* -------actions--------------------- */}
      <div className="flex items-start gap-2.5 px-3 py-2">
        <FeatureButton
          feature="DEPOSIT"
          className="h-10 min-w-20 flex-1 gap-2 px-4"
          onClick={handleDeposit}
        >
          <ArrowDownLeft aria-hidden />
          واریز
        </FeatureButton>
        <FeatureLink
          feature="WITHDRAWAL_FIAT"
          href="/withdraw/fiat"
          variant="outline"
          className="h-10 min-w-20 flex-1 gap-2 border-border px-4 text-primary"
          onClick={onClose}
          onMouseEnter={() => prefetchRoute("/withdraw/fiat")}
        >
          <ArrowUpRight aria-hidden />
          برداشت
        </FeatureLink>
      </div>
    </div>
  );
}

function AssetRow({
  icon,
  title,
  unit,
  value,
  isHidden,
  isLoading,
}: {
  icon: ReactNode;
  title: string;
  unit: string;
  value?: string | null;
  isHidden: boolean;
  isLoading: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2.5 rounded-xl px-3 py-4">
      <div className="flex items-center gap-3">
        {icon}
        <span className="text-sm leading-5 font-normal text-foreground">{title}</span>
      </div>
      <div className="flex items-center gap-1 leading-5">
        {isLoading ? (
          <Skeleton className="h-5 w-14 rounded-full" />
        ) : (
          <StatefulText className="text-sm font-semibold text-foreground" isHidden={isHidden}>
            {value ?? 0}
          </StatefulText>
        )}
        <span className="text-sm font-normal text-muted-foreground">{unit}</span>
      </div>
    </div>
  );
}

function QuickLinkRow({
  item,
  disabled,
  onClick,
  onMouseEnter,
}: {
  item: QuickLink;
  disabled: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
}) {
  const Icon = item.icon;
  const content = (
    <>
      <span className="flex items-center gap-3">
        <Icon className="size-6 shrink-0 text-muted-foreground" aria-hidden />
        <span className="text-sm leading-5 font-normal text-foreground">{item.title}</span>
      </span>
      <ChevronLeft className="size-4 shrink-0 text-muted-foreground" aria-hidden />
    </>
  );
  const rowClass =
    "flex w-full items-center justify-between rounded-xl px-3 py-4 transition-colors";

  if (disabled) {
    return (
      <span aria-disabled="true" className={cn(rowClass, "cursor-not-allowed opacity-50")}>
        {content}
      </span>
    );
  }

  return (
    <Link
      href={item.href}
      className={cn(rowClass, "hover:bg-muted")}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
    >
      {content}
    </Link>
  );
}
