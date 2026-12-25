import { useEffect, useState } from "react";
import { Info, X } from "lucide-react";

import { Button } from "@nargold/uikit";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import StatefulText from "@/components/stateful-text/StatefulText";

import type { RedeemAssetsStepType } from "../page";
import BarOption from "./BarOption";
import { useRedeemStore } from "./store";

interface Props {
  changeActiveStep: (step: RedeemAssetsStepType) => void;
}

const CartStep = ({ changeActiveStep }: Props) => {
  const { selectedBarList, cartInfo } = useRedeemStore();
  const [isPreparationCostInfoModalOpen, setIsPreparationCostInfoModalOpen] = useState(false);

  useEffect(() => {
    if (selectedBarList.length === 0) {
      changeActiveStep("AMOUNT");
    }
  }, [selectedBarList, changeActiveStep]);

  const closePreparationCostInfoModal = () => {
    setIsPreparationCostInfoModalOpen(false);
  };

  const barAmount = selectedBarList.reduce((sum, item) => sum + item.amount, 0);

  return (
    <>
      <div className="relative w-full lg:h-[calc(100dvh-300px)]">
        <div className="flex items-center gap-x-3">
          <div className="text-lg font-bold text-foreground">سبد خرید</div>
          <div className="rounded bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
            {barAmount} شمش
          </div>
        </div>

        <div className="custom-scroll mt-6 h-[calc(100%-52px)] w-full overflow-y-auto pb-[252px]">
          {selectedBarList.map((item) => (
            <BarOption key={item.physical_product_uuid} info={item} />
          ))}
        </div>

        <div
          className={`fixed right-0 bottom-20 z-10 w-full bg-background p-4 lg:absolute lg:bottom-[49px] lg:px-0 ${selectedBarList.length > 5 ? "border-t border-muted" : ""}`}
        >
          <div className="text-base font-semibold text-foreground">جزئیات خرید</div>
          <div className="mt-4 flex w-full items-center justify-between">
            <div className="text-sm font-normal text-muted-foreground">جمع سفارش ({barAmount})</div>
            <div className="flex items-center gap-x-0.5">
              <StatefulText className="text-sm font-normal text-foreground">
                {cartInfo.totalProduct}
              </StatefulText>
              <div className="text-xs font-medium text-muted-foreground">گرم</div>
            </div>
          </div>

          <div className="mt-3 flex w-full items-center justify-between">
            <div className="flex items-center gap-x-2">
              <div className="text-sm font-normal text-muted-foreground">هزینه آماده سازی</div>
              <Button
                variant="ghost"
                className="h-5! w-5! p-0!"
                onClick={() => {
                  setIsPreparationCostInfoModalOpen(true);
                }}
              >
                <Info className="h-5! w-5! text-muted-foreground" />
              </Button>
            </div>
            <div className="flex items-center gap-x-0.5">
              <StatefulText className="text-sm font-normal text-foreground">
                {cartInfo.totalFee}
              </StatefulText>
              <div className="text-xs font-medium text-muted-foreground">گرم</div>
            </div>
          </div>

          <div className="mt-3 flex w-full items-center justify-between py-2">
            <div className="text-sm font-bold text-foreground">جمع کل</div>
            <div className="flex items-center gap-x-0.5">
              <StatefulText className="text-sm font-normal text-foreground">
                {cartInfo.totalValue}
              </StatefulText>
              <div className="text-xs font-medium text-foreground">گرم</div>
            </div>
          </div>
        </div>
      </div>

      <PreparationCostInfoModal
        isOpen={isPreparationCostInfoModalOpen}
        onClose={closePreparationCostInfoModal}
      />
    </>
  );
};

export default CartStep;

const PreparationCostInfoModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-primary">هزینه آماده سازی</div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-6! w-6! items-center justify-center border-none! text-foreground outline-0! transition-colors"
            aria-label="بستن"
          >
            <X className="h-5! w-5!" />
          </button>
        </div>
      }
      dialogContentClassName="lg:max-w-[390px]"
      showCloseButton={false}
    >
      <div className="w-full lg:pt-2">
        <div className="text-xs font-normal text-foreground lg:text-sm">
          این هزینه بابت آماده‌سازی، ضرب و بسته‌بندی طلای فیزیکی از شما دریافت می‌شود.
        </div>

        <Button className="mt-12 w-full" onClick={onClose}>
          متوجه شدم
        </Button>
      </div>
    </DrawerOrModal>
  );
};
