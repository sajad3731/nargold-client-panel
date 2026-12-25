import type { ReactNode } from "react";

import { Spinner } from "@nargold/uikit";

import StatefulText from "@/components/stateful-text/StatefulText";

import { useRedeemStore } from "./store";

interface Props {
  button: ReactNode;
}

const TotalBar = ({ button }: Props) => {
  const { selectedBarList, cartInfo, isDeliveryQuoteOrderPending } = useRedeemStore();

  const barAmount = selectedBarList.reduce((sum, item) => sum + item.amount, 0);

  return (
    <>
      {selectedBarList.length > 0 ? (
        <div className="fixed right-0 bottom-0 z-[30] flex w-full items-center justify-between border-t border-muted bg-background p-4 lg:absolute">
          {button}
          <div className="flex flex-col items-end">
            <div className="text-xs font-normal text-foreground">جمع {barAmount} شمش</div>
            <div className="mt-2 flex items-center gap-x-1">
              {isDeliveryQuoteOrderPending ? (
                <Spinner height={24} className="h-6!" />
              ) : (
                <StatefulText className="text-base font-medium text-foreground">
                  {cartInfo.totalValue}
                </StatefulText>
              )}
              <div className="text-xs font-medium text-muted-foreground">گرم</div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default TotalBar;
