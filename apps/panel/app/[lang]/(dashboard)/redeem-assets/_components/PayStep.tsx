import React, { useEffect, useMemo } from "react";
import { Info, Wallet } from "lucide-react";

import { useDeliveryGetPaymentAccounts } from "@nargold/data";
import { GoldsIcon } from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

import { useRedeemStore } from "./store";

const PayStep = () => {
  const { line, setPayment, cartInfo } = useRedeemStore();

  const { userUuid } = useProfileUser();
  const { data: paymentAccounts } = useDeliveryGetPaymentAccounts(userUuid, {
    settlement_currency_type: line?.metal_type === "GOLD" ? "GOLD18" : "SILVER999",
  });

  //Temporary
  const filteredGoldPayAccount = useMemo(
    () => paymentAccounts?.data.items.filter((item) => item.currency_type === "GOLD18"),
    [paymentAccounts],
  );

  useEffect(() => {
    if (filteredGoldPayAccount && filteredGoldPayAccount.length > 0) {
      setPayment(filteredGoldPayAccount[0]);
    }
  }, [filteredGoldPayAccount, setPayment]);

  return (
    <div className="relative w-full lg:h-[calc(100dvh-300px)]">
      <div className="text-xl font-bold text-foreground">تایید نهایی و پرداخت</div>
      <div className="mt-6 w-full">
        <div className="text-base font-semibold text-foreground">روش پرداخت</div>

        <div className="mt-5 w-full border-b border-muted pb-5">
          <div className="flex w-full items-center gap-x-2.5">
            <Wallet className="h-5! w-5! text-muted-foreground" />
            <div className="text-sm font-bold text-primary">پرداخت از طریق کیف پول</div>
          </div>

          <div className="flex w-full flex-col gap-y-2">
            {filteredGoldPayAccount?.map((item) => (
              <div
                key={item.account_uuid}
                className="mt-5 flex w-full items-center justify-between rounded-lg bg-primary-foreground px-3 py-4"
              >
                <div className="flex items-center gap-x-4">
                  {item.currency_type === "GOLD18" && (
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100">
                      <GoldsIcon className="h-4 w-4 text-brand" />
                    </div>
                  )}
                  <div className="text-xs font-medium text-foreground">
                    {item.currency_type === "GOLD18" ? " کیف پول طلا" : ""}
                  </div>
                </div>
                <div className="flex items-center gap-x-1">
                  <StatefulText className="text-sm font-normal text-foreground">
                    {decimalize(item.available_balance).toFixed()}
                  </StatefulText>
                  <div className="text-sm font-normal text-muted-foreground">گرم</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ----buy-detail----------- */}
      <div className="fixed right-0 bottom-20 z-10 w-full bg-background p-4 lg:absolute lg:bottom-[49px] lg:px-0">
        <div className="text-base font-semibold text-foreground">جزئیات خرید</div>
        <div className="mt-4 flex w-full items-center justify-between">
          <div className="text-sm font-normal text-muted-foreground">
            مقدار {line?.metal_type === "SILVER" ? "نقره" : "طلا"}ی درخواستی شما
          </div>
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
            <Info className="h-5! w-5! text-muted-foreground" />
          </div>
          <div className="flex items-center gap-x-0.5">
            <StatefulText className="text-sm font-normal text-foreground">
              {cartInfo.totalFee}
            </StatefulText>
            <div className="text-xs font-medium text-muted-foreground">گرم</div>
          </div>
        </div>

        {/* <div className="w-full mt-3 flex items-center justify-between">
          <div className="text-sm font-normal text-muted-foreground">
            هزینه ارسال
          </div>
          <div className="flex items-center gap-x-0.5">
            <StatefulText className="text-sm font-normal text-foreground">
              1.5
            </StatefulText>
            <div className="text-xs font-medium text-muted-foreground">گرم</div>
          </div>
        </div> */}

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
  );
};

export default PayStep;
