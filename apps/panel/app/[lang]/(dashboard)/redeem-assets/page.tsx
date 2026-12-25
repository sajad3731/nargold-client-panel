"use client";

import { useEffect, useState, useTransition } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { getApiErrorMessage, useDeliverySubmitOrder, type CurrencyType } from "@nargold/data";
import { Button, ChevronRight, Spinner } from "@nargold/uikit";

import { FeatureGuard } from "@/components/features";
import { useProfileUser } from "@/components/profile";
import { useInvalidateAfterDelivery } from "@/lib/api";
import { useBackStack } from "@/lib/back-stack";

import LivePriceBar from "../../_components/LivePriceBar";
import LineStep from "./_components/LineStep";
import { useRedeemStore } from "./_components/store";
import TotalBar from "./_components/TotalBar";

const AmountStep = dynamic(() => import("./_components/AmountStep"));
const CartStep = dynamic(() => import("./_components/CartStep"));
const DeliveryTimeStep = dynamic(() => import("./_components/DeliveryTimeStep"));
const PayStep = dynamic(() => import("./_components/PayStep"));

export type RedeemAssetsStepType = "LINE" | "AMOUNT" | "CART" | "DELIVERY_TIME" | "PAY";

/** Step the back button returns to; the first step leaves the wizard. */
const PREV_STEP: Record<RedeemAssetsStepType, RedeemAssetsStepType | null> = {
  LINE: null,
  AMOUNT: "LINE",
  CART: "AMOUNT",
  DELIVERY_TIME: "CART",
  PAY: "DELIVERY_TIME",
};

//todo-will-change
export interface SelectedBarItem {
  id: number;
  amount: number;
}

const RedeemAssets = () => {
  const router = useRouter();
  const { goBack } = useBackStack();
  const [activeStep, setActiveStep] = useState<RedeemAssetsStepType>("LINE");
  const {
    deliveryType,
    pickupBranch,
    pickupBranchSlot,
    selectedBarList,
    payment,
    cartInfo,
    isDeliveryQuoteOrderPending,
    reset,
  } = useRedeemStore();

  const changeActiveStep = (step: RedeemAssetsStepType) => {
    setActiveStep(step);
  };

  const handleBack = () => {
    const prev = PREV_STEP[activeStep];
    if (prev) changeActiveStep(prev);
    else void goBack();
  };

  const { userUuid } = useProfileUser();
  const { mutate, isPending } = useDeliverySubmitOrder();
  const invalidateAfterDelivery = useInvalidateAfterDelivery();
  // The mutation's pending flag drops before the result route paints, so the
  // pay button would go idle mid-navigation without a transition.
  const [isNavigating, startNavigation] = useTransition();

  const payHandler = () => {
    mutate(
      {
        userUuid,
        data: {
          delivery_method_type: deliveryType === "STORE" ? "PICKUP" : "SHIP",
          fulfillment_vault_uuid: pickupBranch?.vault_uuid ?? "",
          pickup_date: pickupBranchSlot?.pickup_date,
          items: selectedBarList.map((item) => {
            return {
              physical_product_uuid: item.physical_product_uuid,
              quantity: item.amount,
            };
          }),
          payments: [
            {
              source_account_uuid: payment?.account_uuid ?? "",
              source_amount: cartInfo.totalValue,
              source_currency_type: payment?.currency_type as CurrencyType,
            },
          ],
          pickup_slot: pickupBranchSlot?.slots?.[0],
        },
      },
      {
        onSuccess(data) {
          // The order locks gold and appends to the order list and the activity
          // feed. Marking those stale is synchronous, so the navigation below
          // does not wait on the refetches.
          void invalidateAfterDelivery();
          reset();
          startNavigation(() => {
            router.push(`/redeem-assets/result/${data.data.delivery_order_uuid}`);
          });
        },
        onError(error) {
          toast.error(getApiErrorMessage(error, "fa", "پرداخت با خطا مواجه شد."));
        },
      },
    );
  };

  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restart the wizard every time the route is shown; Activity keeps state across navigations
    changeActiveStep("LINE");
    return () => {
      changeActiveStep("LINE");
      reset();
    };
  }, [reset]);

  const isPayDisabled = !(pickupBranch?.vault_uuid && payment?.account_uuid);

  return (
    <FeatureGuard feature="REDEEM">
      <div className="box-border min-h-[calc(100dvh-64px)] w-full max-w-[100vw] overflow-x-hidden pb-4 lg:min-h-auto lg:pb-10">
        <div className="flex w-full items-center justify-between p-4 lg:hidden">
          <Button
            size="sm"
            variant="ghost"
            className="h-7 p-0! hover:bg-transparent"
            onClick={handleBack}
          >
            <ChevronRight className="h-4 w-4" />
            بازگشت
          </Button>
        </div>
        <LivePriceBar />

        <div className="relative mx-auto w-full overflow-x-hidden rounded-3xl bg-background px-4 py-5 lg:mt-14 lg:max-w-[450px] lg:overflow-y-hidden lg:p-8">
          {activeStep === "LINE" && <LineStep changeActiveStep={changeActiveStep} />}
          {activeStep === "AMOUNT" && (
            <>
              <AmountStep />
              <TotalBar
                button={
                  <Button
                    onClick={() => {
                      changeActiveStep("CART");
                    }}
                    disabled={isDeliveryQuoteOrderPending}
                  >
                    مشاهده سبد خرید
                  </Button>
                }
              />
            </>
          )}
          {activeStep === "CART" && (
            <>
              <CartStep changeActiveStep={changeActiveStep} />
              <TotalBar
                button={
                  <Button
                    onClick={() => {
                      changeActiveStep("DELIVERY_TIME");
                    }}
                    disabled={isDeliveryQuoteOrderPending}
                  >
                    انتخاب زمان تحویل
                  </Button>
                }
              />
            </>
          )}
          {activeStep === "DELIVERY_TIME" && (
            <>
              <DeliveryTimeStep changeActiveStep={changeActiveStep} />
              <TotalBar
                button={
                  <Button
                    onClick={() => {
                      changeActiveStep("PAY");
                    }}
                  >
                    ثبت سفارش
                  </Button>
                }
              />
            </>
          )}
          {activeStep === "PAY" && (
            <>
              <PayStep />
              <TotalBar
                button={
                  <Button
                    onClick={payHandler}
                    disabled={isPending || isNavigating || isPayDisabled}
                  >
                    {isPending || isNavigating ? <Spinner className="h-4 w-4" /> : " پرداخت با طلا"}
                  </Button>
                }
              />
            </>
          )}
        </div>
      </div>
    </FeatureGuard>
  );
};

export default RedeemAssets;
