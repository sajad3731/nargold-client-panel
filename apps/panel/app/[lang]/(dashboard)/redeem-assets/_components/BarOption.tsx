"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Minus, Plus, X } from "lucide-react";
import { toast } from "sonner";

import {
  getApiErrorMessage,
  useDeliveryQuoteOrder,
  type DeliverySearchProductNormalized,
} from "@nargold/data";
import { Button, cn } from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

import { useRedeemStore, type DeliveryProductWithAmount } from "./store";

const BarOption = ({ info }: { info: DeliverySearchProductNormalized }) => {
  const [isAddBarModalOpen, setIsAddBarModalOpen] = useState(false);

  const {
    selectedBarList,
    setSelectedBarList,
    line,
    userBalance,
    setCartInfo,
    setIsDeliveryQuoteOrderPending,
    cartInfo,
  } = useRedeemStore();

  const selectedBarInfo = selectedBarList.find(
    (item) => item.physical_product_uuid === info.physical_product_uuid,
  );

  const closeAddBarModal = () => {
    setIsAddBarModalOpen(false);
  };

  const openAddBarModalOpen = () => {
    const feeAmount = decimalize(info.settlement_grams_per_unit)
      .mul(info.making_fee_percent)
      .dividedBy(100);
    if (
      decimalize(cartInfo.totalValue)
        .add(info.settlement_grams_per_unit)
        .add(feeAmount)
        .greaterThan(userBalance)
    ) {
      toast.error("موجودی شما کافی نیست");
    } else {
      setIsAddBarModalOpen(true);
    }
  };

  const { userUuid } = useProfileUser();
  const { mutate, isPending } = useDeliveryQuoteOrder();

  useEffect(() => {
    setIsDeliveryQuoteOrderPending(isPending);
  }, [isPending, setIsDeliveryQuoteOrderPending]);

  const handleQuoteOrder = (
    oldList: DeliveryProductWithAmount[],
    newList: DeliveryProductWithAmount[],
  ) => {
    if (newList.length > 0) {
      mutate(
        {
          userUuid,
          data: {
            items: newList.map((item) => {
              return {
                physical_product_uuid: item.physical_product_uuid,
                quantity: item.amount,
              };
            }),
          },
        },
        {
          onSuccess(data) {
            setCartInfo({
              totalFee: decimalize(data.data.making_fee_grams).toFixed(),
              totalProduct: decimalize(data.data.total_product_grams).toFixed(),
              totalValue: decimalize(data.data.total_settlement_grams).toFixed(),
            });
          },
          onError(error) {
            setSelectedBarList(oldList);
            toast.error(getApiErrorMessage(error, "fa", "تغییرات با خطا مواجه شد."));
          },
        },
      );
    } else {
      setCartInfo({
        totalFee: "0",
        totalProduct: "0",
        totalValue: "0",
      });
    }
  };

  const confirmAddBar = () => {
    const oldList = selectedBarList;
    const newList = [...selectedBarList, { ...info, amount: 1 }];
    setSelectedBarList(newList);
    handleQuoteOrder(oldList, newList);
    closeAddBarModal();
  };

  const increaseBarHandler = (item: DeliveryProductWithAmount) => {
    const feeAmount = decimalize(item.settlement_grams_per_unit)
      .mul(item.making_fee_percent)
      .dividedBy(100);
    if (
      decimalize(cartInfo.totalValue)
        .add(item.settlement_grams_per_unit)
        .add(feeAmount)
        .greaterThan(userBalance)
    ) {
      toast.error("موجودی شما کافی نیست");
    } else {
      const oldList = selectedBarList;

      const newList = selectedBarList.map((barItem) =>
        barItem.physical_product_uuid === item.physical_product_uuid
          ? { ...barItem, amount: barItem.amount + 1 }
          : barItem,
      );

      setSelectedBarList(newList);
      handleQuoteOrder(oldList, newList);
    }
  };

  const decreaseBarHandler = (item: DeliveryProductWithAmount) => {
    const oldList = selectedBarList;

    const newList =
      item.amount === 1
        ? selectedBarList.filter(
            (barItem) => barItem.physical_product_uuid !== item.physical_product_uuid,
          )
        : selectedBarList.map((barItem) =>
            barItem.physical_product_uuid === item.physical_product_uuid
              ? { ...barItem, amount: barItem.amount - 1 }
              : barItem,
          );

    setSelectedBarList(newList);
    handleQuoteOrder(oldList, newList);
  };

  const isDisabled = decimalize(info.settlement_grams_per_unit).greaterThan(userBalance);

  return (
    <>
      <div
        className={cn(
          "flex w-full justify-between gap-x-2 border-b border-muted py-4 last:border-none",
          isDisabled && "opacity-50",
        )}
      >
        <div>
          <div className="text-sm font-medium text-foreground">
            {/* شمش استاندارد طلا 1 گرمی ۲۴ عیار */}
            {info.title}
          </div>
          {line?.metal_type === "GOLD" && (
            <div className="mt-2 text-xs font-normal text-muted-foreground">
              معادل {info.settlement_grams_per_unit} گرم طلای ۱۸ عیار{" "}
            </div>
          )}
          {selectedBarInfo ? (
            <div className="mt-4 flex items-center gap-x-3">
              <Button
                variant="secondary"
                className="h-8 w-8"
                onClick={() => {
                  increaseBarHandler(selectedBarInfo);
                }}
                disabled={isPending}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <div className="flex flex-col items-center gap-y-0.5">
                <div className="text-base font-medium text-foreground">
                  {selectedBarInfo.amount}
                </div>
                <div className="text-[10px] font-medium text-foreground">عدد</div>
              </div>
              <Button
                variant="secondary"
                className="h-8 w-8"
                onClick={() => {
                  decreaseBarHandler(selectedBarInfo);
                }}
                disabled={isPending}
              >
                <Minus className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              className="mt-4"
              onClick={openAddBarModalOpen}
              disabled={isDisabled}
            >
              <Plus className="h-4 w-4" />
              افزودن
            </Button>
          )}
        </div>
        <Image
          src="/assets/images/redeem-asset/redeem-asset-gold-bar.png"
          alt="gold-bar"
          width={72}
          height={72}
          className="h-[72px] w-[72px]"
        />
      </div>
      <AddBarModal
        isOpen={isAddBarModalOpen}
        onClose={closeAddBarModal}
        confirmAddBar={confirmAddBar}
        info={info}
      />
    </>
  );
};

export default BarOption;

const AddBarModal = ({
  isOpen,
  onClose,
  confirmAddBar,
  info,
}: {
  isOpen: boolean;
  onClose: () => void;
  confirmAddBar: () => void;
  info: DeliverySearchProductNormalized;
}) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      dialogContentClassName="max-w-[370px]"
      showCloseButton={false}
      title={
        <div className="flex w-full items-center justify-center lg:justify-between">
          <div className="text-sm font-bold text-foreground">{info.title}</div>
          <button
            type="button"
            onClick={onClose}
            className="hidden h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none! lg:flex"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      }
    >
      <div className="w-full">
        <div className="flex w-full items-center justify-between border-b border-muted pb-4">
          <div className="flex items-center gap-x-2">
            <div className="text-sm font-semibold text-foreground">هزینه خدمات</div>
            <StatefulText isPercentage className="text-xs font-semibold text-muted-foreground">
              {info.making_fee_percent}
            </StatefulText>
          </div>
          <div className="flex items-center gap-x-1">
            <StatefulText className="text-base font-medium text-foreground">
              {decimalize(info.making_fee_percent)
                .mul(info.settlement_grams_per_unit)
                .dividedBy(100)
                .toFixed()}
            </StatefulText>
            <div className="text-xs font-normal text-muted-foreground">گرم</div>
          </div>
        </div>

        <div className="mt-4 text-xs font-medium text-muted-foreground">
          این هزینه بابت آماده‌سازی، ضرب و بسته‌بندی طلای فیزیکی از شما دریافت می‌شود.
        </div>

        <Button className="mt-10 w-full" onClick={confirmAddBar}>
          افزودن
        </Button>
      </div>
    </DrawerOrModal>
  );
};
