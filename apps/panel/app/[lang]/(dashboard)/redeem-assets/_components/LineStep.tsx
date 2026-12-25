"use client";

import React, { useState } from "react";
import { CastleIcon, ChevronLeft, MapPinned, X } from "lucide-react";

import {
  getDeliverySearchLinesQueryKey,
  useDeliverySearchLinesNormalized,
  type DeliverySearchLineNormalized,
} from "@nargold/data";
import { Button, pressable, Skeleton } from "@nargold/uikit";

import { ApiError } from "@/components/api-error";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

import type { RedeemAssetsStepType } from "../page";
import { useRedeemStore, type RedeemDeliveryType } from "./store";

interface Props {
  changeActiveStep: (step: RedeemAssetsStepType) => void;
}

const LineStep = ({ changeActiveStep }: Props) => {
  const [isDeliveryTypeModalOpen, setIsDeliveryTypeModalOpen] = useState(false);

  const closeDeliveryTypeModal = () => {
    setIsDeliveryTypeModalOpen(false);
  };

  const openDeliveryTypeModal = () => {
    setIsDeliveryTypeModalOpen(true);
  };

  const { setLine } = useRedeemStore();

  const { userUuid } = useProfileUser();
  const {
    data: deliveryLines,
    isLoading: isDeliveryLinesLoading,
    isError: isDeliveryLinesError,
    refetch: refetchDeliveryLines,
  } = useDeliverySearchLinesNormalized(userUuid, undefined, {
    query: {
      enabled: !!userUuid,
      queryKey: getDeliverySearchLinesQueryKey(userUuid),
    },
  });

  return (
    <>
      <div className="w-full">
        <div className="text-lg font-bold text-foreground">دریافت فیزیکی</div>
        <div className="mt-3 text-xs font-medium text-muted-foreground">نوع شمش را مشخص کنید</div>
        {!isDeliveryLinesError ? (
          <div className="mt-5 flex w-full flex-col gap-y-4">
            {!isDeliveryLinesLoading && deliveryLines?.data.items.length !== 0
              ? deliveryLines?.data.items.map((item) => (
                  <LineCard
                    key={item.category_uuid}
                    info={item}
                    setLine={setLine}
                    openDeliveryTypeModal={openDeliveryTypeModal}
                  />
                ))
              : [1, 2].map((item) => <LineCardLoading key={item} />)}
          </div>
        ) : (
          <div className="mt-5 w-full rounded-lg border border-border px-4 py-6">
            <ApiError
              retryFunction={() => {
                void refetchDeliveryLines();
              }}
            />
          </div>
        )}
      </div>
      <DeliveryTypeModal
        isOpen={isDeliveryTypeModalOpen}
        onClose={closeDeliveryTypeModal}
        changeActiveStep={changeActiveStep}
      />
    </>
  );
};

export default LineStep;

interface LineCardProps {
  info: DeliverySearchLineNormalized;
  setLine: (line: DeliverySearchLineNormalized) => void;
  openDeliveryTypeModal: () => void;
}

const LineCard = ({ info, setLine, openDeliveryTypeModal }: LineCardProps) => {
  return (
    <div className="w-full rounded-lg border border-muted px-4 py-5">
      <div className="flex w-full items-center justify-between">
        <div className={`text-lg font-semibold text-foreground ${!info.is_active && "opacity-30"}`}>
          {info.title}
        </div>
        {!info.is_active && (
          <div className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            غیرفعال
          </div>
        )}
      </div>
      <div className={`mt-6 flex items-center gap-x-2 ${!info.is_active ? "opacity-30" : ""}`}>
        <div className="h-1 w-1 rounded-full bg-muted-foreground" />
        <div className="text-sm font-normal text-foreground">
          بازدهی {info.yield_window_days} روزه
        </div>
        <StatefulText isColorful isPercentage showPlusIcon className="text-sm font-normal">
          {info.yield_percent}
        </StatefulText>
      </div>
      <div className={`mt-3 flex items-center gap-x-2 ${!info.is_active ? "opacity-30" : ""}`}>
        <div className="h-1 w-1 rounded-full bg-muted-foreground" />
        <div className="text-sm font-normal text-foreground">
          حداقل مقدار خرید از {info.min_purchase_grams} گرم
        </div>
      </div>
      <Button
        className="mt-6 w-full"
        disabled={!info.is_active}
        onClick={() => {
          setLine(info);
          openDeliveryTypeModal();
        }}
      >
        انتخاب {info.title} <ChevronLeft className="h-4 w-4" />
      </Button>
    </div>
  );
};

const LineCardLoading = () => {
  return (
    <div className="w-full rounded-lg border border-muted px-4 py-5">
      <div className="flex w-full items-center justify-between">
        <Skeleton className="h-7 w-20 rounded-full" />
      </div>
      <div className="mt-6 flex items-center gap-x-2">
        <div className="h-1 w-1 rounded-full bg-muted-foreground" />
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-9 rounded-full" />
      </div>
      <div className="mt-3 flex items-center gap-x-2">
        <div className="h-1 w-1 rounded-full bg-muted-foreground" />
        <Skeleton className="h-5 w-32 rounded-full" />
      </div>
      <Skeleton className="mt-6 h-10 w-full rounded-lg" />
    </div>
  );
};

type DeliveryTypeStatus = "ACTIVE" | "INACTIVE" | "COMING_SOON";

interface DeliveryTypeListItem {
  type: RedeemDeliveryType;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  status: DeliveryTypeStatus;
}

const deliveryTypeList: DeliveryTypeListItem[] = [
  {
    type: "STORE",
    title: "تحویل حضوری",
    subtitle: "دریافت فوری از مرکز تحویل نارگلد",
    icon: CastleIcon,
    status: "ACTIVE",
  },
  {
    type: "HOME",
    title: "ارسال درب منزل",
    subtitle: "ارسال سریع و مطمئن به سراسر کشور",
    icon: MapPinned,
    status: "COMING_SOON",
  },
];

const DeliveryTypeModal = ({
  isOpen,
  onClose,
  changeActiveStep,
}: {
  isOpen: boolean;
  onClose: () => void;
  changeActiveStep: (step: RedeemAssetsStepType) => void;
}) => {
  const { setDeliveryType } = useRedeemStore();
  const selectDeliveryType = (type: RedeemDeliveryType) => {
    setDeliveryType(type);
    onClose();
    changeActiveStep("AMOUNT");
  };

  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      title={
        <div className="flex w-full justify-between">
          <div className="text-xl font-bold text-primary">انتخاب نحوه ارسال</div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none!"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      }
      dialogContentClassName="max-w-[370px]"
      showCloseButton={false}
    >
      <div className="flex w-full flex-col gap-y-4 pt-6">
        {deliveryTypeList.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.type}
              className={`flex w-full items-center justify-between gap-x-2 rounded-xl border border-muted p-4 ${item.status !== "ACTIVE" ? "cursor-not-allowed" : "cursor-pointer"}`}
              {...pressable(() => {
                if (item.status === "ACTIVE") {
                  selectDeliveryType(item.type);
                }
              })}
            >
              <div
                className={`flex items-center gap-x-4 ${item.status !== "ACTIVE" ? "opacity-50" : ""}`}
              >
                <Icon className="h-6! w-6! stroke-1 text-muted-foreground" />
                <div>
                  <div className="text-sm font-semibold text-foreground">{item.title}</div>
                  <div className="mt-2 text-xs font-normal text-muted-foreground">
                    {item.subtitle}
                  </div>
                </div>
              </div>
              {item.status === "ACTIVE" && (
                <ChevronLeft className="h-6 w-6 text-muted-foreground" />
              )}
              {item.status === "COMING_SOON" && (
                <div className="rounded-full bg-brand px-2 py-0.5 text-xs font-medium text-amber-800">
                  به‌زودی
                </div>
              )}
              {item.status !== "ACTIVE" && item.status !== "COMING_SOON" && (
                <div className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  غیرفعال
                </div>
              )}
            </div>
          );
        })}
      </div>
    </DrawerOrModal>
  );
};
