"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  useLedgerListUserAccountsNormalized,
  type AccountWithValuationNormalized,
} from "@nargold/data";
import {
  ArrowDownLeft,
  ArrowUpLeft,
  Button,
  ChevronLeft,
  cn,
  Drawer,
  DrawerContent,
  pressable,
  Skeleton,
} from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import { ApiError } from "@/components/api-error";
import { AssetLogo } from "@/components/asset-logo";
import { useFiatDepositMethodModal } from "@/components/fiat-deposit-method";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useFeatureDisabled } from "@/lib/features";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

/** After normalization the cash (IRR) account is remapped to the TMN code. */
const CASH_CURRENCY_CODE = "TMN";

/** Cash withdrawal always goes straight to the fiat withdraw flow. */
const CASH_WITHDRAW_LINK = "/withdraw/fiat";

/**
 * The asset detail drawer must finish closing before the deposit-method sheet
 * opens: on mobile both are vaul drawers and two mounted at once fight over
 * the body scroll lock. Matches vaul's 500ms close transition.
 */
const DRAWER_CLOSE_MS = 500;

interface AssetRow {
  account: AccountWithValuationNormalized;
  /** Share of total portfolio value, as a percentage string (e.g. "26.26"). */
  allocationPercent: string;
}

function buildRows(accounts: AccountWithValuationNormalized[]): AssetRow[] {
  const total = accounts.reduce(
    (sum, account) => sum.add(decimalize(account.value_in_irt)),
    decimalize(0),
  );
  return accounts.map((account) => ({
    account,
    allocationPercent: total.isZero()
      ? "0"
      : decimalize(account.value_in_irt).div(total).mul(100).toFixed(2),
  }));
}

function isCashAccount(account: AccountWithValuationNormalized): boolean {
  return account.currency.code === CASH_CURRENCY_CODE;
}

const Assets = () => {
  const isMobile = useIsMobile();
  const { userUuid } = useProfileUser();
  const accountsQuery = useLedgerListUserAccountsNormalized(userUuid, undefined, {
    query: { enabled: !!userUuid },
  });

  if (accountsQuery.isError) {
    return <ApiErrorState retryFunction={() => accountsQuery.refetch()} />;
  }

  const rows = buildRows(accountsQuery.data?.data.accounts ?? []);

  return (
    <>
      {isMobile ? (
        <AssetsMobile rows={rows} isLoading={accountsQuery.isLoading} />
      ) : (
        <AssetsDesktop rows={rows} isLoading={accountsQuery.isLoading} />
      )}
    </>
  );
};

export default Assets;

const AssetsTableHeader = [
  { id: "1", title: "سرمایه", position: "justify-start" },
  { id: "2", title: "درصد سرمایه", position: "justify-center", width: "w-[100px]" },
  { id: "3", title: "موجودی گرمی", position: "justify-center" },
  { id: "4", title: "معادل تومانی", position: "justify-center" },
  { id: "5", title: "تغییرات ۲۴ ساعت", width: "w-[130px]", position: "justify-center" },
  { id: "6", title: "", width: "w-[210px]", position: "justify-center" },
];

const AssetsDesktop = ({ rows, isLoading }: { rows: AssetRow[]; isLoading: boolean }) => {
  // WALLET_PNL gates the per-asset 24h change column.
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");
  const { open: openFiatDepositMethodModal } = useFiatDepositMethodModal();
  return (
    <div className="w-full rounded-3xl bg-background p-6">
      <div className="text-base font-bold text-foreground">دارایی‌هایی شما</div>
      {/* -------table-header---------------------- */}
      <div className="mt-4 flex w-full items-center gap-x-2 py-4">
        {AssetsTableHeader.map((item) => (
          <div
            key={item.id}
            className={`${item.width ?? "flex-1"} flex shrink-0 items-center gap-x-1 ${item.position}`}
          >
            <div className="text-sm font-medium text-muted-foreground">{item.title}</div>
          </div>
        ))}
      </div>
      {/* -------table-body---------------------- */}
      {isLoading && <AssetsDesktopLoading />}
      {!isLoading && rows.length === 0 && <EmptyState />}
      {!isLoading && rows.length > 0 && (
        <div className="w-full">
          {rows.map(({ account, allocationPercent }) => {
            const isCash = isCashAccount(account);
            const buyLink = `/trade?mode=buy&metal_type=${account.currency.code}`;
            const sellLink = isCash
              ? CASH_WITHDRAW_LINK
              : `/trade?mode=sell&metal_type=${account.currency.code}`;
            return (
              <div
                key={account.account_uuid}
                className="flex w-full items-center gap-x-2 border-b border-border py-8 last:border-none"
              >
                <div className="flex flex-1 items-center gap-x-2">
                  <AssetLogo
                    src={account.currency.logo_url}
                    alt={account.currency.persian_name}
                    size={24}
                  />
                  <div className="text-sm font-medium text-foreground">
                    {account.currency.persian_name}
                  </div>
                </div>

                <div className="flex w-[100px] shrink-0 items-center justify-center text-sm font-medium text-foreground">
                  {allocationPercent}%
                </div>

                <div className="flex flex-1 items-center justify-center gap-x-1">
                  <StatefulText className="text-sm font-medium text-foreground">
                    {isCash ? null : account.available}
                  </StatefulText>
                  {!isCash && <div className="text-sm font-medium text-foreground">گرم</div>}
                </div>

                <div className="flex flex-1 items-center justify-center gap-x-1">
                  <StatefulText className="text-sm font-medium text-foreground">
                    {account.value_in_irt}
                  </StatefulText>
                  <div className="text-sm font-medium text-foreground">تومان</div>
                </div>

                <div className="flex w-[130px] items-center justify-center">
                  <StatefulText
                    className="text-center text-sm font-normal"
                    isColorful
                    isPercentage
                    showPlusIcon
                  >
                    {pnlGated ? undefined : account.change_24h_percent}
                  </StatefulText>
                </div>
                <div className="flex w-[210px] items-center gap-x-2">
                  {/* Cash deposit picks a method in the modal instead of routing. */}
                  {isCash ? (
                    <Button
                      variant="secondary"
                      className="h-8 flex-1"
                      onClick={openFiatDepositMethodModal}
                    >
                      واریز
                    </Button>
                  ) : (
                    <Link href={buyLink} className="flex-1">
                      <Button variant="secondary" className="h-8 w-full">
                        خرید
                      </Button>
                    </Link>
                  )}
                  <Link href={sellLink} className="flex-1">
                    <Button variant="secondary" className="h-8 w-full">
                      {isCash ? "برداشت" : "فروش"}
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const AssetsDesktopLoading = () => {
  return (
    <div className="w-full">
      {[1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="flex w-full items-center gap-x-2 border-b border-border py-8 last:border-none"
        >
          <div className="flex flex-1 items-center gap-x-2">
            <Skeleton className="h-6 w-6 rounded-full" />
            <Skeleton className="h-5 w-8 rounded-full" />
          </div>

          <div className="flex w-[100px] shrink-0 items-center justify-center text-sm font-medium text-foreground">
            <Skeleton className="h-5 w-8 rounded-full" />
          </div>

          <div className="flex flex-1 items-center justify-center gap-x-1">
            <Skeleton className="h-5 w-8 rounded-full" />
          </div>

          <div className="flex flex-1 items-center justify-center gap-x-1">
            <Skeleton className="h-5 w-8 rounded-full" />
          </div>

          <div className="flex w-[130px] items-center justify-center">
            <Skeleton className="h-5 w-8 rounded-full" />
          </div>
          <div className="flex w-[210px] items-center gap-x-2">
            <Skeleton className="h-8 flex-1 rounded-lg" />
            <Skeleton className="h-8 flex-1 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
};

const AssetsMobile = ({ rows, isLoading }: { rows: AssetRow[]; isLoading: boolean }) => {
  const [selectedAccount, setSelectedAccount] = useState<AccountWithValuationNormalized | null>(
    null,
  );

  return (
    <>
      <div className="w-full">
        <div className="text-sm font-bold text-foreground">دارایی‌های شما</div>
        {isLoading ? (
          <AssetsMobileLoading />
        ) : (
          <div className="mt-4 flex w-full flex-col gap-y-2">
            {rows.length === 0 ? (
              <EmptyState />
            ) : (
              rows.map(({ account, allocationPercent }) => (
                <div
                  key={account.account_uuid}
                  className="flex w-full items-center justify-between rounded-lg border border-muted px-4 py-5"
                  {...pressable(() => setSelectedAccount(account))}
                >
                  <div className="flex items-center gap-x-3">
                    <AssetLogo
                      src={account.currency.logo_url}
                      alt={account.currency.persian_name}
                      size={24}
                    />
                    <div>
                      <div className="text-xs font-bold text-foreground">
                        {account.currency.persian_name}
                      </div>
                      <div className="mt-1.5 text-[10px] font-normal text-muted-foreground">
                        {allocationPercent}%
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-x-2">
                    <div className="flex items-center gap-x-1">
                      <StatefulText className="text-xs font-medium text-foreground">
                        {account.value_in_irt}
                      </StatefulText>
                      <div className="text-xs font-medium text-foreground">تومان</div>
                    </div>
                    <ChevronLeft className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
      <MobileAssetDetailDrawer
        account={selectedAccount}
        isOpen={!!selectedAccount}
        onClose={() => setSelectedAccount(null)}
      />
    </>
  );
};

const AssetsMobileLoading = () => {
  return (
    <div className="mt-4 flex w-full flex-col gap-y-2">
      {[1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="flex w-full items-center justify-between rounded-lg border border-muted px-4 py-5"
        >
          <div className="flex items-center gap-x-3">
            <Skeleton className="h-6 w-6 rounded-full" />
            <div>
              <Skeleton className="h-4 w-8 rounded-full" />
              <Skeleton className="mt-1.5 h-4 w-9 rounded-full" />
            </div>
          </div>
          <div className="flex items-center gap-x-2">
            <Skeleton className="h-4 w-16 rounded-full" />
            <Skeleton className="h-5 w-5 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
};

/** Exact 24h Toman delta from the current value and the 24h percent change. */
function computeChangeAmount(
  valueIrt: string,
  changePercent: string | number | null | undefined,
): string | null {
  const factor = decimalize(1).add(decimalize(changePercent).div(100));
  if (factor.isZero()) return null;
  const value = decimalize(valueIrt);
  return value.sub(value.div(factor)).toFixed(0);
}

const MobileAssetDetailDrawer = ({
  account,
  isOpen,
  onClose,
}: {
  account: AccountWithValuationNormalized | null;
  isOpen: boolean;
  onClose: () => void;
}) => {
  // WALLET_PNL gates the 24h change percent / amount in the asset detail.
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");
  const { open: openFiatDepositMethodModal } = useFiatDepositMethodModal();
  const openDepositTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isCash = account ? isCashAccount(account) : false;
  const pricePerGram =
    account && !isCash && decimalize(account.available).gt(0)
      ? decimalize(account.value_in_irt).div(account.available).toFixed(0)
      : null;
  const changeAmount = account
    ? computeChangeAmount(account.value_in_irt, account.change_24h_percent)
    : null;

  useEffect(
    () => () => {
      if (openDepositTimeoutRef.current) {
        clearTimeout(openDepositTimeoutRef.current);
      }
    },
    [],
  );

  const handleCashDeposit = () => {
    onClose();
    if (openDepositTimeoutRef.current) {
      clearTimeout(openDepositTimeoutRef.current);
    }
    openDepositTimeoutRef.current = setTimeout(openFiatDepositMethodModal, DRAWER_CLOSE_MS);
  };

  return (
    <Drawer
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DrawerContent className="max-h-[85vh]">
        {account && (
          <div className="flex w-full flex-col items-center px-4 pt-6 pb-12">
            <AssetLogo
              src={account.currency.logo_url}
              alt={account.currency.persian_name}
              size={40}
            />

            <div className="mt-2 text-xl font-bold text-primary">
              {account.currency.persian_name}
            </div>

            <div className="mt-6 text-xs font-semibold text-muted-foreground">موجودی</div>

            <div className="mt-2 flex items-center gap-x-1">
              <StatefulText className="text-xl font-bold text-primary">
                {account.value_in_irt}
              </StatefulText>
              <div className="text-xs font-medium text-muted-foreground">تومان</div>
            </div>

            {!isCash && (
              <div className="mt-2 flex items-center gap-x-1">
                <StatefulText className="text-sm font-bold text-foreground">
                  {account.available}
                </StatefulText>
                <div className="text-xs font-medium text-muted-foreground">گرم</div>
              </div>
            )}

            {!isCash && (
              <div className="w-full px-4">
                <div className="mt-7 flex w-full items-center justify-between border-b border-muted pb-2">
                  <div className="text-xs font-medium text-muted-foreground">قیمت فعلی</div>
                  <div className="flex items-center gap-x-1">
                    <StatefulText className="text-xs font-medium text-muted-foreground">
                      {pricePerGram}
                    </StatefulText>
                    <div className="text-xs font-medium text-muted-foreground">تومان</div>
                  </div>
                </div>

                <div className="mt-2 flex w-full items-center justify-between">
                  <div className="text-xs font-medium text-muted-foreground">تغییرات امروز</div>
                  <div className="flex items-center gap-x-2">
                    <StatefulText
                      className="text-xs font-medium"
                      isColorful
                      isPercentage
                      showPlusIcon
                    >
                      {pnlGated ? undefined : account.change_24h_percent}
                    </StatefulText>
                    <StatefulText className="text-xs font-medium" isColorful showPlusIcon>
                      {pnlGated ? undefined : changeAmount}
                    </StatefulText>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 flex w-full items-center gap-x-2">
              {/* Cash deposit picks a method in the modal instead of routing. */}
              {isCash ? (
                <button
                  type="button"
                  onClick={handleCashDeposit}
                  className={cn(
                    "flex h-20 flex-1 flex-col items-center justify-center gap-y-2 rounded-lg bg-primary-foreground",
                  )}
                >
                  <ArrowDownLeft className="h-6 w-6 text-brand" />
                  <div className="text-xs font-medium text-muted-foreground">واریز</div>
                </button>
              ) : (
                <Link
                  href={`/trade?mode=buy&metal_type=${account.currency.code}`}
                  className={cn(
                    "flex h-20 flex-1 flex-col items-center justify-center gap-y-2 rounded-lg bg-primary-foreground",
                  )}
                >
                  <ArrowDownLeft className="h-6 w-6 text-brand" />
                  <div className="text-xs font-medium text-muted-foreground">خرید</div>
                </Link>
              )}
              <Link
                href={
                  isCash
                    ? CASH_WITHDRAW_LINK
                    : `/trade?mode=sell&metal_type=${account.currency.code}`
                }
                className={cn(
                  "flex h-20 flex-1 flex-col items-center justify-center gap-y-2 rounded-lg bg-primary-foreground",
                )}
              >
                <ArrowUpLeft className="h-6 w-6 text-brand" />
                <div className="text-xs font-medium text-muted-foreground">
                  {isCash ? "برداشت" : "فروش"}
                </div>
              </Link>
            </div>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
};

const EmptyState = () => {
  return (
    <div className="flex h-[200px] w-full flex-col items-center justify-center gap-x-4 rounded-xl border border-muted lg:h-[400px] lg:border-none">
      <div className="text-center text-base font-medium text-foreground">دیتایی یافت نشد</div>
    </div>
  );
};

const ApiErrorState = ({ retryFunction }: { retryFunction?: () => void }) => {
  return (
    <div className="w-full rounded-3xl bg-background lg:p-6">
      <div className="text-base font-bold text-foreground">دارایی‌هایی شما</div>
      <div className="mt-2 flex h-[350px] w-full items-center justify-center rounded-xl border border-muted lg:mt-0 lg:border-none">
        <ApiError retryFunction={retryFunction} />
      </div>
    </div>
  );
};
