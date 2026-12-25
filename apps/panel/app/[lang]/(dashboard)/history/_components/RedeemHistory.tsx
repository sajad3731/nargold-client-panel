import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ShoppingBag } from "lucide-react";

import {
  getDeliverySearchOrdersQueryKey,
  useDeliverySearchOrdersNormalized,
  type DeliverySearchOrderNormalized,
} from "@nargold/data";
import { Skeleton } from "@nargold/uikit";
import { formatDate } from "@nargold/utils";

import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

import { redeemStatusColor, redeemStatusLabel } from "./redeem-status";
import RedeemEmptyState from "./RedeemEmptyState";

const RedeemHistory = () => {
  const isMobile = useIsMobile();
  const { userUuid } = useProfileUser();
  const { data: deliverySearchOrders, isLoading: isDeliverySearchOrdersLoading } =
    useDeliverySearchOrdersNormalized(
      userUuid,
      {
        page: 1,
        page_size: 10,
      },
      {
        query: {
          enabled: !!userUuid,
          queryKey: getDeliverySearchOrdersQueryKey(userUuid, {
            page: 1,
            page_size: 10,
          }),
        },
      },
    );

  return (
    <>
      {!isDeliverySearchOrdersLoading && deliverySearchOrders?.data.items.length === 0 ? (
        <RedeemEmptyState />
      ) : (
        <>
          {isMobile ? (
            <Mobile
              isLoading={isDeliverySearchOrdersLoading}
              list={deliverySearchOrders?.data.items ?? []}
            />
          ) : (
            <Desktop
              isLoading={isDeliverySearchOrdersLoading}
              list={deliverySearchOrders?.data.items ?? []}
            />
          )}
        </>
      )}
    </>
  );
};

export default RedeemHistory;

const RedeemTableHeader = [
  { id: "1", title: "کد سفارش", position: "justify-start" },
  { id: "2", title: "شیوه پرداخت", position: "justify-center" },
  { id: "3", title: "مقدار پرداختی", position: "justify-center" },
  { id: "4", title: "وضعیت", position: "justify-center" },
  { id: "5", title: "تاریخ", position: "justify-center", width: "w-[100px]" },
  { id: "7", title: "جزییات", width: "w-[50px]", position: "justify-end" },
];

const Desktop = ({
  isLoading,
  list,
}: {
  isLoading: boolean;
  list: DeliverySearchOrderNormalized[];
}) => {
  return (
    <div className="w-full">
      {/* -------table-header---------------------- */}
      <div className="mt-4 flex w-full items-center gap-x-3 py-4">
        {RedeemTableHeader.map((item) => (
          <div
            key={item.id}
            className={`${item.width ?? "flex-1"} flex shrink-0 items-center gap-x-1 ${item.position}`}
          >
            <div className="text-sm font-medium text-muted-foreground">{item.title}</div>
          </div>
        ))}
      </div>
      {/* -------table-body---------------------- */}
      {isLoading ? (
        <RedeemHistoryDesktopLoading />
      ) : (
        <div className="w-full">
          {list.map((item) => {
            // const status = fiatStatusBadge(deposit.deposit_status_type);
            return (
              <Link
                key={item.delivery_order_uuid}
                href={`/history/${item.delivery_order_uuid}?category=redeem`}
                className="flex w-full items-center gap-x-3 border-b border-border py-10 last:border-none"
              >
                <div className="flex-1 text-right text-xs font-normal text-foreground">
                  {item.request_number}
                </div>

                <div className="flex flex-1 items-center justify-center gap-x-2">
                  <div className="h-6 w-6 rounded-full bg-muted">
                    <Image
                      src={item.settlement_currency_meta.logo_url}
                      width={24}
                      height={24}
                      alt="currency-logo"
                      className="h-6 w-6 rounded-full"
                    />
                  </div>
                  <div className="text-xs font-medium text-foreground">
                    {item.settlement_currency_meta.persian_name}
                  </div>
                </div>

                <div className="flex flex-1 items-center justify-center gap-x-2">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {item.total_settlement_grams}
                  </StatefulText>
                  <div className="text-xs font-medium text-foreground">گرم</div>
                </div>

                <div className="flex flex-1 items-center justify-center">
                  <div
                    className={`rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium ${redeemStatusColor(item.status_type)}`}
                  >
                    {redeemStatusLabel(item.status_type)}
                  </div>
                </div>

                <div className="w-[100px] text-center text-xs font-medium text-muted-foreground">
                  {formatDate(item.created_at)}
                </div>
                <div className="flex w-[50px] shrink-0 items-center justify-end">
                  <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

const RedeemHistoryDesktopLoading = () => {
  return (
    <div className="w-full">
      {[1, 2, 3, 4, 5].map((item) => {
        return (
          <div
            key={item}
            className="flex w-full items-center gap-x-3 border-b border-border py-10 last:border-none"
          >
            <div className="w-[90px] text-right text-xs font-normal text-foreground">
              <Skeleton className="h-4 w-1/2 rounded-full" />
            </div>

            <div className="flex flex-1 items-center justify-center gap-x-2">
              <Skeleton className="h-6 w-6 rounded-full" />
              <Skeleton className="h-4 w-1/2 rounded-full" />
            </div>

            <div className="flex flex-1 items-center justify-center gap-x-2">
              <Skeleton className="h-4 w-1/2 rounded-full" />
            </div>

            <div className="flex flex-1 items-center justify-center">
              <Skeleton className="h-5 w-1/2 rounded-full" />
            </div>

            <div className="flex w-[100px] items-center justify-center">
              <Skeleton className="h-4 w-1/2 rounded-full" />
            </div>
            <div className="flex w-[50px] shrink-0 items-center justify-end">
              <ChevronLeft className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Mobile = ({
  list,
  isLoading,
}: {
  list: DeliverySearchOrderNormalized[];
  isLoading: boolean;
}) => {
  return (
    <>
      {isLoading ? (
        <MobileLoading />
      ) : (
        <div className="w-full">
          {list.map((item) => (
            <Link
              key={item.delivery_order_uuid}
              href={`/history/${item.delivery_order_uuid}?category=redeem`}
              className="flex w-full items-center justify-between border-b border-border py-6 last:border-none"
            >
              <div className="flex items-center gap-x-4">
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-accent">
                  <ShoppingBag
                    className={`h-4 w-4 ${
                      item.status_type === "REJECTED" || item.status_type === "CANCELED"
                        ? "text-muted-foreground"
                        : "text-destructive"
                    }`}
                  />
                </div>
                <div>
                  <div className="text-sm font-bold text-foreground">
                    سفارش {item.request_number}
                  </div>
                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                    {formatDate(item.created_at)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-x-1">
                <div
                  className={`rounded-full bg-secondary px-2.5 py-0.5 text-center text-xs font-medium ${redeemStatusColor(item.status_type)}`}
                >
                  {redeemStatusLabel(item.status_type)}
                </div>
                <ChevronLeft className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
};

const MobileLoading = () => {
  return (
    <div className="w-full">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="flex w-full items-center justify-between border-b border-border py-6 last:border-none"
        >
          <div className="flex items-center gap-x-4">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div>
              <Skeleton className="h-5 w-20" />
              <Skeleton className="mt-1 h-4 w-16" />
            </div>
          </div>

          <div className="flex items-center gap-x-1">
            <Skeleton className="h-5 w-23" />
            <ChevronLeft className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      ))}
    </div>
  );
};
