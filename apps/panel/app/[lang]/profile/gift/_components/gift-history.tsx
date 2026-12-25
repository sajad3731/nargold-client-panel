"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronsUpDown, ChevronUp, SearchX } from "lucide-react";

import {
  useMarketingSearchGiftCodePayoutsNormalized,
  type GiftCodePayoutNormalized,
} from "@nargold/data";
import { cn, Skeleton } from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import { EmptyState, useProfileUser } from "@/components/profile";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import StatefulText from "@/components/stateful-text/StatefulText";
import { SUPPRESS_QUERY_ERROR_TOAST } from "@/lib/api/query-client";
import { formatJalaliDateTimeDash, formatJalaliHistoryDateTime } from "@/lib/datetime/jalali";

const PAGE_PARAMS = { page: 1, page_size: 50 } as const;

type SortField = "code" | "currency" | "amount" | "created_at";
type SortDirection = "asc" | "desc";

const COLUMNS: ReadonlyArray<{ field: SortField; title: string }> = [
  { field: "code", title: "کد هدیه" },
  { field: "currency", title: "نوع جایزه" },
  { field: "amount", title: "مقدار جایزه" },
  { field: "created_at", title: "تاریخ دریافت" },
];

type CurrencyMetaOf = GiftCodePayoutNormalized["currency_type_meta"];

/**
 * Reward amounts are denominated in the reward currency, so the unit label
 * comes off the currency meta: Toman for the Rial-backed wallet (already
 * remapped IRR → TMN upstream), the metal unit for weighted assets, and the
 * asset's own name for anything counted in pieces (coins).
 */
const UNIT_LABELS_FA: Record<string, string> = {
  GRAM: "گرم",
  MESGHAL: "مثقال",
  OUNCE: "انس",
};

function isTomanCurrency(meta: CurrencyMetaOf): boolean {
  return meta.code === "TMN" || meta.code === "IRR";
}

function rewardUnitLabel(meta: CurrencyMetaOf): string {
  if (isTomanCurrency(meta)) return "تومان";
  const unit = meta.unit ? UNIT_LABELS_FA[meta.unit] : undefined;
  return unit ?? meta.persian_name;
}

/**
 * Mobile rows carry unit and asset in one line ("۰.۰۰۰۴ گرم طلا"), where the
 * desktop table splits them across the amount and type columns.
 */
function rewardAmountSuffix(meta: CurrencyMetaOf): string {
  if (isTomanCurrency(meta)) return "تومان";
  const unit = meta.unit ? UNIT_LABELS_FA[meta.unit] : undefined;
  return unit ? `${unit} ${meta.persian_name}` : meta.persian_name;
}

function sortPayouts(
  items: GiftCodePayoutNormalized[],
  field: SortField,
  direction: SortDirection,
): GiftCodePayoutNormalized[] {
  const factor = direction === "asc" ? 1 : -1;

  return [...items].sort((a, b) => {
    switch (field) {
      case "code":
        return factor * (a.code ?? "").localeCompare(b.code ?? "");
      case "currency":
        return (
          factor *
          a.currency_type_meta.persian_name.localeCompare(b.currency_type_meta.persian_name, "fa")
        );
      case "amount":
        // Amounts are strings of arbitrary precision — compare as decimals, not
        // as Number, so long gram values keep their ordering.
        return factor * decimalize(a.amount).comparedTo(decimalize(b.amount));
      case "created_at":
      default:
        return factor * (new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    }
  });
}

export function GiftHistory() {
  const { userUuid } = useProfileUser();
  // A history read that fails should not toast over the claim form — the empty
  // state covers it. (It also 404s until the backend ships the endpoint.)
  const { data, isLoading } = useMarketingSearchGiftCodePayoutsNormalized(
    userUuid,
    {
      ...PAGE_PARAMS,
      gift_code_variant_types: ["NORMAL", "SOCIAL"],
      gift_code_types: ["STATIC", "UNIQUE"],
    },
    SUPPRESS_QUERY_ERROR_TOAST,
  );

  const [sortField, setSortField] = useState<SortField>("created_at");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const items = useMemo(
    () => sortPayouts(data?.data?.items ?? [], sortField, sortDirection),
    [data, sortField, sortDirection],
  );

  const toggleSort = (field: SortField) => {
    if (field === sortField) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSortField(field);
    setSortDirection("desc");
  };

  return (
    <section className="py-4` w-full rounded-3xl bg-card px-0 sm:rounded-xl sm:border sm:border-muted sm:bg-background sm:p-6 lg:px-4">
      <h2 className="text-right text-sm leading-5 font-bold text-foreground sm:text-base sm:leading-6">
        تاریخچه
      </h2>

      {isLoading && <LoadingRows />}
      {!isLoading && items.length === 0 && (
        <EmptyState
          icon={SearchX}
          title="تاریخچه شما خالی است"
          description="هدیه‌ای که دریافت کنید اینجا نمایش داده می‌شود."
        />
      )}
      {!isLoading && items.length > 0 && (
        <>
          {/* Desktop: sortable 4-column table. */}
          <div className="mt-6 hidden lg:block">
            <div className="flex items-center gap-[11px]">
              {COLUMNS.map(({ field, title }, index) => (
                <button
                  key={field}
                  type="button"
                  onClick={() => toggleSort(field)}
                  aria-label={`مرتب‌سازی بر اساس ${title}`}
                  className={cn(
                    "flex flex-1 items-center gap-1 text-sm leading-5 font-medium text-muted-foreground transition-colors hover:text-foreground",
                    index === 0 ? "justify-start" : "justify-center",
                  )}
                >
                  <SortIcon active={sortField === field} direction={sortDirection} />
                  <span>{title}</span>
                </button>
              ))}
            </div>

            {items.map((item) => (
              <div
                key={item.campaign_payout_uuid}
                className="flex h-[68px] items-center gap-[11px] border-b border-border last:border-none"
              >
                <div className="flex-1 text-right text-sm font-medium text-foreground uppercase">
                  {item.code ?? "—"}
                </div>
                <div className="flex-1 text-center text-sm font-medium text-foreground">
                  {item.currency_type_meta.persian_name}
                </div>
                <div className="flex flex-1 items-center justify-center gap-1 text-sm font-medium text-foreground">
                  <StatefulText className="text-sm font-medium text-foreground">
                    {decimalize(item.amount).toFixed()}
                  </StatefulText>
                  <span>{rewardUnitLabel(item.currency_type_meta)}</span>
                </div>
                <div
                  dir="ltr"
                  className="flex-1 text-center text-xs leading-4 font-medium text-muted-foreground"
                >
                  {formatJalaliHistoryDateTime(item.created_at)}
                </div>
              </div>
            ))}
          </div>

          {/* Mobile: asset badge + amount/code on the right, date on the left. */}
          <div className="mt-4 flex flex-col gap-2 lg:hidden">
            {items.map((item) => (
              <MobileRow key={item.campaign_payout_uuid} item={item} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function SortIcon({ active, direction }: { active: boolean; direction: SortDirection }) {
  if (!active) {
    return <ChevronsUpDown className="size-4 shrink-0 opacity-60" />;
  }
  return direction === "asc" ? (
    <ChevronUp className="size-4 shrink-0" />
  ) : (
    <ChevronDown className="size-4 shrink-0" />
  );
}

function MobileRow({ item }: { item: GiftCodePayoutNormalized }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-border py-2 last:border-none">
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted">
          <RemoteLogoImage
            src={item.currency_type_meta.logo_url}
            alt={item.currency_type_meta.code}
            fallbackText={item.currency_type_meta.code}
            size={24}
            className="size-6"
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1 text-right">
          <div className="flex items-center gap-1">
            <StatefulText className="text-xs leading-4 font-semibold text-foreground">
              {decimalize(item.amount).toFixed()}
            </StatefulText>
            <span className="text-xs leading-4 font-semibold text-foreground">
              {rewardAmountSuffix(item.currency_type_meta)}
            </span>
          </div>
          <p className="truncate text-xs leading-4 font-normal text-muted-foreground uppercase">
            {item.code ?? "-"}
          </p>
        </div>
      </div>

      <span dir="ltr" className="shrink-0 text-xs leading-4 font-medium text-muted-foreground">
        {formatJalaliDateTimeDash(item.created_at)}
      </span>
    </div>
  );
}

function LoadingRows() {
  return (
    <>
      <div className="mt-6 hidden flex-col lg:flex">
        {[1, 2, 3].map((row) => (
          <div
            key={row}
            className="flex h-[68px] items-center gap-[11px] border-b border-border last:border-none"
          >
            <Skeleton className="h-5 flex-1 rounded-full" />
            <Skeleton className="h-5 flex-1 rounded-full" />
            <Skeleton className="h-5 flex-1 rounded-full" />
            <Skeleton className="h-5 flex-1 rounded-full" />
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-2 lg:hidden">
        {[1, 2, 3].map((row) => (
          <div
            key={row}
            className="flex items-center justify-between gap-2 border-b border-border py-2 last:border-none"
          >
            <Skeleton className="h-4 w-24 rounded-full" />
            <div className="flex items-center gap-2">
              <Skeleton className="size-6 rounded-full" />
              <div className="flex flex-col items-end gap-1">
                <Skeleton className="h-4 w-20 rounded-full" />
                <Skeleton className="h-4 w-12 rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
