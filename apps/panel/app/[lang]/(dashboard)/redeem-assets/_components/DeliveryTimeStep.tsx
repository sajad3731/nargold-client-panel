import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { formatDate } from "@nargold/utils";

import type { RedeemAssetsStepType } from "../page";

import "swiper/css";
import "swiper/css/free-mode";

import { useEffect } from "react";
import { Clock3, MapPin } from "lucide-react";

import {
  getDeliveryGetPickupBranchSlotsQueryKey,
  getDeliverySearchPickupBranchesQueryKey,
  useDeliveryGetPickupBranchSlots,
  useDeliverySearchPickupBranches,
  type PickupBranchSlotOutputDTOV1,
} from "@nargold/data";
import { pressable, Skeleton } from "@nargold/uikit";

import { useProfileUser } from "@/components/profile";

import { BranchMap } from "./BranchMap";
import { useRedeemStore } from "./store";

interface Props {
  changeActiveStep: (step: RedeemAssetsStepType) => void;
}

const DeliveryTimeStep = (_props: Props) => {
  const { pickupBranch, setPickupBranch, pickupBranchSlot, setPickupBranchSlot, line } =
    useRedeemStore();

  const selectDay = (value: PickupBranchSlotOutputDTOV1) => {
    setPickupBranchSlot(value);
  };

  const { userUuid } = useProfileUser();
  const { data: pickupBranches } = useDeliverySearchPickupBranches(
    userUuid,
    { page: 1, page_size: 5 },
    {
      query: {
        enabled: !!userUuid,
        queryKey: getDeliverySearchPickupBranchesQueryKey(userUuid),
      },
    },
  );

  useEffect(() => {
    if (pickupBranches && pickupBranches?.data.items.length > 0) {
      setPickupBranch(pickupBranches?.data.items[0]);
    }
  }, [pickupBranches, setPickupBranch]);

  const { data: pickupBranchSlots } = useDeliveryGetPickupBranchSlots(
    userUuid,
    pickupBranch?.vault_uuid ?? "",
    undefined,
    {
      query: {
        enabled: !!userUuid && !!pickupBranch?.vault_uuid,
        queryKey: getDeliveryGetPickupBranchSlotsQueryKey(userUuid, pickupBranch?.vault_uuid),
      },
    },
  );

  useEffect(() => {
    if (pickupBranchSlots?.data.items) {
      setPickupBranchSlot(pickupBranchSlots?.data.items[0]);
    }
  }, [pickupBranchSlots?.data.items, setPickupBranchSlot]);

  return (
    <div className="relative w-full pb-20 lg:h-[calc(100dvh-300px)] lg:pb-0">
      <div className="text-xl font-bold text-foreground">انتخاب زمان تحویل</div>
      <div className="mt-6 w-full text-xs font-medium text-muted-foreground">
        انتخاب روز مراجعه به شعبه نارگلد
      </div>
      <div className="mt-3 w-full">
        <Swiper
          modules={[FreeMode]}
          dir="rtl"
          freeMode
          slidesPerView="auto"
          spaceBetween={8}
          className="m-0!"
        >
          {pickupBranchSlots?.data.items.map((item) => (
            <SwiperSlide key={item.pickup_date} className="w-[75px]!">
              <div
                className={`flex h-20 w-[75px] shrink-0 cursor-pointer flex-col items-center justify-center gap-y-2 rounded-xl border ${pickupBranchSlot?.pickup_date === item.pickup_date ? "border-primary" : "border-border"}`}
                {...pressable(() => {
                  selectDay(item);
                })}
              >
                <div className="text-xs font-medium text-primary">
                  {formatDate(item.pickup_date, { weekday: "long" })}
                </div>
                <div className="flex items-center justify-center gap-x-1">
                  <div className="text-base font-semibold text-foreground">
                    {formatDate(item.pickup_date, { day: "numeric" })}
                  </div>
                  <div className="text-xs font-medium text-muted-foreground">
                    {formatDate(item.pickup_date, { month: "long" })}
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
      <div className="mt-6 flex w-full items-center gap-x-4 border-b border-muted pb-4">
        <Clock3 className="h-5 w-5 text-muted-foreground" />
        <div>
          <div className="text-sm font-medium text-primary">
            ساعت کاری جهت دریافت {line?.metal_type === "SILVER" ? "نقره" : "طلا"}
          </div>
          <div className="mt-2 text-sm font-medium text-muted-foreground">
            {/* از ساعت ۱۱:۰۰ تا ۱۹:۰۰ */}
            {pickupBranchSlot?.slots[0]}
          </div>
        </div>
      </div>

      <div className="custom-scroll w-full lg:h-[calc(100%-220px)] lg:overflow-auto lg:pb-20">
        <div className="mt-4 flex w-full items-center gap-x-4 pb-4">
          <MapPin className="h-5 w-5 text-muted-foreground" />
          <div>
            <div className="text-sm font-medium text-primary">
              آدرس شعبه {pickupBranch?.name} نارگلد
            </div>
            <div className="mt-2 text-sm font-normal text-muted-foreground">
              {pickupBranch?.full_address}
            </div>
          </div>
        </div>

        <div className="custom-scroll mt-2 w-full rounded-xl">
          {pickupBranch ? (
            <BranchMap
              latitude={Number(pickupBranch?.latitude)}
              longitude={Number(pickupBranch?.longitude)}
            />
          ) : (
            <Skeleton className="h-[220px] w-full rounded-xl" />
          )}
        </div>
      </div>
    </div>
  );
};

export default DeliveryTimeStep;
