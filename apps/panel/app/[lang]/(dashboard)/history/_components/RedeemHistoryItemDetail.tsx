import { useState, type MouseEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ReceiptText, ShoppingBag } from "lucide-react";

import { getDeliveryGetOrderDetailQueryKey, useDeliveryGetOrderDetail } from "@nargold/data";
import { Button, ChevronRight, pressable, Skeleton } from "@nargold/uikit";
import { decimalize, formatDate } from "@nargold/utils";

import { ApiError } from "@/components/api-error";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useBackStack } from "@/lib/back-stack";

import { redeemStatusColor, redeemStatusLabel } from "./redeem-status";

const REDEEM_HISTORY_HREF = "/history?category=redeem";

/**
 * Click handler for the detail's "back" links: follows the back stack, with the
 * redeem list as the fallback. Modified clicks (new tab/window) keep the link's
 * default.
 */
function useRedeemBackClick() {
  const { goBack } = useBackStack();
  return (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    void goBack(REDEEM_HISTORY_HREF);
  };
}

interface Props {
  uuid: string;
}

const RedeemHistoryItemDetail = ({ uuid }: Props) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const handleBackClick = useRedeemBackClick();

  const { userUuid, fullName, phoneNumber } = useProfileUser();
  const {
    data: orderDetail,
    isLoading,
    isError,
    refetch,
  } = useDeliveryGetOrderDetail(userUuid, uuid, {
    query: {
      enabled: !!userUuid && !!uuid,
      queryKey: getDeliveryGetOrderDetailQueryKey(userUuid, uuid),
    },
  });

  const barAmount = orderDetail?.data.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      {!isLoading ? (
        <div className="w-full">
          <div className="flex w-full items-center justify-between px-4 py-2 lg:p-0">
            <Link href={REDEEM_HISTORY_HREF} onClick={handleBackClick}>
              <Button variant="ghost" className="p-0! hover:bg-transparent">
                <ChevronRight className="h-4 w-4" />
                بازگشت
              </Button>
            </Link>
          </div>
          {!isError ? (
            <div className="flex min-h-[calc(100dvh-56px)] w-full flex-col bg-background p-4 lg:mt-4 lg:min-h-auto lg:rounded-3xl lg:p-6">
              <div className="flex w-full items-center justify-between">
                <div className="text-xl font-bold text-foreground">
                  سفارش {orderDetail?.data.request_number}
                </div>
                <div
                  className={`rounded-full bg-secondary px-2.5 py-1 text-xs font-medium ${redeemStatusColor(orderDetail?.data.status_type)}`}
                >
                  {redeemStatusLabel(orderDetail?.data.status_type)}
                </div>
              </div>

              <div className="mt-6 flex w-full flex-col gap-y-3 border-b border-muted pb-4">
                <RowDetail title="کد پیگیری سفارش">
                  <div className="text-xs font-medium text-foreground">
                    {orderDetail?.data.request_number}
                  </div>
                </RowDetail>

                <RowDetail title="تاریخ ثبت سفارش">
                  <div className="text-xs font-medium text-foreground">
                    {orderDetail?.data.created_at ? formatDate(orderDetail?.data.created_at) : "-"}
                  </div>
                </RowDetail>
              </div>

              <div className="mt-4 flex w-full flex-col gap-y-3 border-b border-muted pb-4">
                <RowDetail title="تحویل گیرنده">
                  <div className="text-xs font-medium text-foreground">{fullName}</div>
                </RowDetail>

                <RowDetail title="شماره تماس">
                  <div className="text-xs font-medium text-foreground">{phoneNumber}</div>
                </RowDetail>

                <RowDetail title="زمان تحویل">
                  <div className="text-xs font-medium text-foreground" style={{ direction: "rtl" }}>
                    {orderDetail?.data.pickup_date
                      ? `${formatDate(orderDetail?.data.pickup_date, {
                          weekday: "long",
                        })} ${formatDate(orderDetail?.data.pickup_date, {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}`
                      : ""}{" "}
                    - بازه {orderDetail?.data.pickup_slot}
                  </div>
                </RowDetail>

                <RowDetail title="روش تحویل">
                  <div className="text-xs font-medium text-foreground">
                    {orderDetail?.data.delivery_method_type === "PICKUP"
                      ? "دریافت حضوری"
                      : "ارسال درب منزل"}
                  </div>
                </RowDetail>

                <RowDetail title="آدرس" isVertical>
                  <div className="text-xs leading-6 font-medium text-foreground">
                    {orderDetail?.data.full_vault_address}
                  </div>
                </RowDetail>
              </div>

              <div className="mt-4 flex w-full flex-col gap-y-3">
                <RowDetail title="وزن شمش‌های دریافتی">
                  <div className="flex items-center gap-x-1">
                    <StatefulText className="text-xs font-medium text-foreground">
                      {decimalize(orderDetail?.data.total_product_grams).toFixed()}
                    </StatefulText>
                    <div className="text-xs font-medium text-muted-foreground">گرم</div>
                  </div>
                </RowDetail>

                <RowDetail title="هزینه خدمات">
                  <div className="flex items-center gap-x-1">
                    <StatefulText className="text-xs font-medium text-foreground">
                      {decimalize(orderDetail?.data.making_fee_grams).toFixed()}
                    </StatefulText>
                    <div className="text-xs font-medium text-muted-foreground">گرم</div>
                  </div>
                </RowDetail>

                <RowDetail title="نوع پرداخت">
                  <div className="text-xs font-medium text-foreground">
                    پرداخت با{" "}
                    {orderDetail?.data.settlement_currency_type === "GOLD18" ? "کیف پول طلا" : ""}
                  </div>
                </RowDetail>

                <RowDetail
                  title="جمع کل گرمی"
                  titleClasName="text-sm! font-semibol! text-foreground!"
                >
                  <div className="flex items-center gap-x-1">
                    <StatefulText className="text-sm font-medium text-foreground">
                      {decimalize(orderDetail?.data.total_settlement_grams).toFixed()}
                    </StatefulText>
                    <div className="text-sm font-medium text-foreground">گرم</div>
                  </div>
                </RowDetail>
              </div>

              {(orderDetail?.data.status_type === "DELIVERED" ||
                orderDetail?.data.status_type === "SHIPPED") && (
                <div className="mt-4 flex w-full items-center gap-x-3 rounded-lg border border-border p-4">
                  <ShoppingBag className="h-4 w-4 text-foreground" />
                  <div className="text-xs font-normal text-foreground">
                    سفارش شما در تاریخ{" "}
                    {orderDetail?.data.pickup_date
                      ? formatDate(orderDetail?.data.pickup_date, {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })
                      : ""}{" "}
                    تحویل داده شد
                  </div>
                </div>
              )}

              <div
                className="mt-4 flex w-full cursor-pointer items-center justify-between rounded-lg bg-primary-foreground px-4 py-3"
                {...pressable(() => {
                  setIsExpanded((oldState) => !oldState);
                })}
              >
                <div className="flex items-center gap-x-2">
                  <ShoppingBag className="h-5! w-5! stroke-1 text-muted-foreground" />
                  <div className="text-sm font-medium text-foreground">جزئیات سفارش</div>
                  <div className="h-1 w-1 rounded-full bg-muted" />
                  <div className="text-xs font-normal text-muted-foreground">{barAmount} شمش</div>
                </div>
                <ChevronDown
                  className={`h-6 w-6 text-muted-foreground transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
                />
              </div>

              <div
                className={`mb-4 w-full overflow-hidden transition-all duration-300 lg:mb-0 ${isExpanded ? "max-h-[10000px]" : "max-h-0"}`}
              >
                {orderDetail?.data.items.map((item) => (
                  <div
                    key={item.delivery_order_item_uuid}
                    className="flex w-full items-center justify-between border-b border-muted py-4 last:border-none"
                  >
                    <div className="flex items-center gap-x-2">
                      <Image
                        src="/assets/images/redeem-asset/redeem-asset-gold-bar.png"
                        alt="gold-bar"
                        width={48}
                        height={48}
                        className="h-12 w-12"
                      />
                      <div>
                        <div className="text-sm font-medium text-foreground">
                          {item.product_title}
                        </div>
                        {orderDetail.data.metal_type === "GOLD" && (
                          <div className="mt-2 text-xs font-normal text-muted-foreground">
                            معادل {decimalize(item.settlement_grams_per_unit).toFixed()} گرم طلای ۱۸
                            عیار{" "}
                          </div>
                        )}
                        <div className="mt-2 text-xs font-normal text-muted-foreground">
                          سریال محصول : {item.serial_numbers?.[0]}
                        </div>
                      </div>
                    </div>
                    <div className="text-xs font-normal text-foreground">{item.quantity} عدد</div>
                  </div>
                ))}
              </div>

              <div className="mt-auto inline-block w-full lg:mt-4">
                {(orderDetail?.data.status_type === "DELIVERED" ||
                  orderDetail?.data.status_type === "SHIPPED") && (
                  <Button
                    variant="secondary"
                    className="w-full"
                    // onClick={handlePrint}
                  >
                    <ReceiptText className="h-4 w-4" />
                    دانلود فاکتور
                  </Button>
                )}

                <Link
                  href={REDEEM_HISTORY_HREF}
                  onClick={handleBackClick}
                  className="mt-2.5 inline-block w-full"
                >
                  <Button variant="outline" className="w-full">
                    بازگشت
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[50dvh] w-full items-center justify-center bg-background lg:rounded-3xl">
              <ApiError
                retryFunction={() => {
                  void refetch();
                }}
              />
            </div>
          )}
        </div>
      ) : (
        <Loading />
      )}
    </>
  );
};

export default RedeemHistoryItemDetail;

const RowDetail = ({
  title,
  children,
  isVertical = false,
  titleClasName,
  isLoading = false,
}: {
  title: string;
  children: ReactNode;
  isVertical?: boolean;
  titleClasName?: string;
  isLoading?: boolean;
}) => {
  return (
    <div
      className={`flex w-full items-center justify-between ${isVertical ? "flex-wrap gap-y-2" : "flex-row"}`}
    >
      <div className={`text-xs font-medium text-muted-foreground ${titleClasName}`}>{title}</div>
      {isLoading ? <Skeleton className="h-4 w-16 rounded-full" /> : <div>{children}</div>}
    </div>
  );
};

const Loading = () => {
  const handleBackClick = useRedeemBackClick();
  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between px-4 py-2 lg:p-0">
        <Link href={REDEEM_HISTORY_HREF} onClick={handleBackClick}>
          <Button variant="ghost" className="p-0! hover:bg-transparent">
            <ChevronRight className="h-4 w-4" />
            بازگشت
          </Button>
        </Link>
      </div>
      <div className="flex min-h-[calc(100dvh-56px)] w-full flex-col bg-background p-4 lg:mt-4 lg:min-h-auto lg:rounded-3xl lg:p-6">
        <div className="flex w-full items-center justify-between">
          <Skeleton className="h-7 w-24 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>

        <div className="mt-6 flex w-full flex-col gap-y-3 border-b border-muted pb-4">
          <RowDetail title="کد پیگیری سفارش" isLoading>
            <div />
          </RowDetail>

          <RowDetail title="تاریخ ثبت سفارش" isLoading>
            <div />
          </RowDetail>
        </div>

        <div className="mt-4 flex w-full flex-col gap-y-3 border-b border-muted pb-4">
          <RowDetail title="تحویل گیرنده" isLoading>
            <div />
          </RowDetail>

          <RowDetail title="شماره تماس" isLoading>
            <div />
          </RowDetail>

          <RowDetail title="زمان تحویل" isLoading>
            <div />
          </RowDetail>

          <RowDetail title="روش تحویل" isLoading>
            <div />
          </RowDetail>

          <RowDetail title="آدرس" isVertical isLoading>
            <div />
          </RowDetail>
        </div>

        <div className="mt-4 flex w-full flex-col gap-y-3">
          <RowDetail title="وزن شمش‌های دریافتی" isLoading>
            <div />
          </RowDetail>

          <RowDetail title="هزینه خدمات" isLoading>
            <div />
          </RowDetail>

          <RowDetail title="نوع پرداخت" isLoading>
            <div />
          </RowDetail>

          <RowDetail
            title="جمع کل گرمی"
            titleClasName="text-sm! font-semibol! text-foreground!"
            isLoading
          >
            <div />
          </RowDetail>
        </div>

        <Skeleton className="mt-4 h-12 w-full rounded-lg" />

        <div className="mt-auto inline-block w-full lg:mt-4">
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
};
