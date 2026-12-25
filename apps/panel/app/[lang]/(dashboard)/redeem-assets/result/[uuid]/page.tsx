"use client";

import React, { type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, BadgeCheck, GiftIcon, History } from "lucide-react";

import { getDeliveryGetOrderDetailQueryKey, useDeliveryGetOrderDetail } from "@nargold/data";
import { Button, GoldsIcon } from "@nargold/uikit";
import { decimalize, formatDate } from "@nargold/utils";

import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

const Page = () => {
  const params = useParams<{ uuid: string }>();
  const uuid = params.uuid;

  const { userUuid } = useProfileUser();
  const { data: orderDetail } = useDeliveryGetOrderDetail(userUuid, uuid, {
    query: {
      enabled: !!userUuid && !!uuid,
      queryKey: getDeliveryGetOrderDetailQueryKey(userUuid, uuid),
    },
  });

  return (
    <div className="box-border h-dvh w-full max-w-[100vw] overflow-x-hidden pb-4 lg:min-h-auto lg:pb-10">
      <div className="relative mx-auto flex h-full w-full flex-col items-center overflow-hidden bg-background p-4 pt-10 lg:mt-8 lg:h-auto lg:max-w-[450px] lg:rounded-3xl lg:p-6 lg:pt-20">
        <Image
          alt=""
          src="/assets/images/trade/trade-success-image.webp"
          width={1676}
          height={872}
          loading="eager"
          className="absolute top-0 left-0 z-0 w-full"
        />
        <BadgeCheck className="h-16! w-16! stroke-1 text-success" />
        <div className="mt-4 text-center text-xl font-bold text-foreground">در حال آماده سازی</div>

        <div className="relative mt-4 flex w-full items-center justify-center gap-x-2">
          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-primary-foreground p-4">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full ${orderDetail?.data.metal_type === "GOLD" ? "bg-amber-100" : "bg-neutral-100"}`}
            >
              <GoldsIcon
                className={`h-5! w-5! ${orderDetail?.data.metal_type === "GOLD" ? "text-brand" : "text-neutral-400"}`}
              />
            </div>
            <div className="mt-4 text-xs font-normal text-muted-foreground">مقدار خرید‌ (گرم)</div>
            <StatefulText className="mt-2 text-lg font-medium text-foreground">
              {decimalize(orderDetail?.data.total_settlement_grams).toFixed()}
            </StatefulText>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-primary-foreground p-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-400">
              <GiftIcon className="h-5! w-5! text-black" />
            </div>
            <div className="mt-4 text-xs font-normal text-muted-foreground">تعداد شمش</div>
            <div className="mt-2 text-lg font-medium text-foreground">
              {orderDetail?.data.total_pieces} عدد
            </div>
          </div>
          <div className="absolute z-2 flex h-8 w-8 items-center justify-center rounded-full bg-muted">
            <ArrowLeft className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>

        <div className="mt-4 w-full">
          <DetailsDataRow title="تاریخ مراجعه">
            <div className="text-xs font-medium text-foreground">
              {orderDetail?.data.pickup_date
                ? formatDate(orderDetail?.data.pickup_date, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "-"}
            </div>
          </DetailsDataRow>

          <DetailsDataRow title="ساعت تحویل">
            <div className="text-xs font-medium text-foreground">
              ساعت {orderDetail?.data.pickup_slot}
            </div>
          </DetailsDataRow>

          <DetailsDataRow title="آدرس شعبه">
            <div className="text-xs font-medium text-foreground">
              {orderDetail?.data.full_vault_address}
            </div>
          </DetailsDataRow>

          {/* <DetailsDataRow title="کارمزد فروش ">
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-xs font-medium text-foreground">
               {orderDetail?.data.making_fee_grams}
              </StatefulText>
              <div className="text-xs font-medium text-muted-foreground">
                تومان
              </div>
            </div>
          </DetailsDataRow> */}

          <DetailsDataRow title="هزینه خدمات">
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-xs font-medium text-foreground">
                {decimalize(orderDetail?.data.making_fee_grams).toFixed()}
              </StatefulText>
              <div className="text-xs font-medium text-muted-foreground">گرم</div>
            </div>
          </DetailsDataRow>

          <DetailsDataRow title="تاریخ">
            <div className="text-xs font-medium text-muted-foreground">
              {orderDetail?.data.pickup_date
                ? formatDate(orderDetail?.data.created_at, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "-"}
            </div>
          </DetailsDataRow>

          <DetailsDataRow title="جمع کل" titleClassName="text-sm! font-semibold! text-foreground!">
            <div className="flex items-center gap-x-1">
              <StatefulText className="text-sm font-medium text-foreground">
                {decimalize(orderDetail?.data.total_settlement_grams).toFixed()}
              </StatefulText>
              <div className="text-sm font-medium text-foreground">گرم</div>
            </div>
          </DetailsDataRow>
        </div>

        <Link href="/history?category=redeem" className="mt-auto w-full lg:mt-6">
          <Button className="w-full">
            <History className="h-4 w-4" />
            درخواست های من
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default Page;

const DetailsDataRow = ({
  title,
  children,
  titleClassName,
}: {
  title: string;
  children: ReactNode;
  titleClassName?: string;
}) => {
  return (
    <div className="flex w-full items-center justify-between border-b border-muted py-2 last:border-none">
      <div className={`text-xs font-medium text-muted-foreground ${titleClassName ?? ""}`}>
        {title}
      </div>
      {children}
    </div>
  );
};
