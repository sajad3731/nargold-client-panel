"use client";

import { useState, type ReactNode } from "react";
import { Check, CircleAlert, Clock, X } from "lucide-react";
import { toast } from "sonner";

import { OTCTradeStatusType, useOtcCancelLimitOrder, type OTCTradeNormalized } from "@nargold/data";
import { Button, cn, Spinner } from "@nargold/uikit";
import { formatNumberWithCommas } from "@nargold/utils";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useOfflineGate } from "@/components/offline-gate";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useInvalidateAfterLimitOrder } from "@/lib/api";
import { formatJalaliHistoryDateTime } from "@/lib/datetime/jalali";

import { currencyLabel } from "../../_components/trade-math";
import {
  daysUntil,
  limitOrderCancelReason,
  limitOrderFigures,
  limitOrderStatus,
} from "./order-view";

const Row = ({
  title,
  children,
  strong = false,
}: {
  title: string;
  children: ReactNode;
  strong?: boolean;
}) => (
  <div className="flex w-full items-center justify-between border-b border-muted py-3 last:border-none">
    <div
      className={cn(
        "text-sm",
        strong ? "font-bold text-foreground" : "font-normal text-muted-foreground",
      )}
    >
      {title}
    </div>
    {children}
  </div>
);

const Amount = ({
  value,
  unit,
  strong = false,
}: {
  value: string | number | null;
  unit: string;
  strong?: boolean;
}) => (
  <div className="flex items-center gap-1">
    <StatefulText
      className={cn("text-foreground", strong ? "text-base font-bold" : "text-sm font-medium")}
    >
      {value}
    </StatefulText>
    <span className={cn("text-muted-foreground", strong ? "text-base font-bold" : "text-[10px]")}>
      {unit}
    </span>
  </div>
);

const StatusIcon = ({ status }: { status: OTCTradeStatusType }) => {
  if (status === OTCTradeStatusType.COMPLETED) {
    return (
      <div className="flex size-[52px] items-center justify-center rounded-2xl bg-green-800">
        <Check className="size-7 text-white" />
      </div>
    );
  }
  if (
    status === OTCTradeStatusType.CANCELED ||
    status === OTCTradeStatusType.EXPIRED ||
    status === OTCTradeStatusType.FAILED ||
    status === OTCTradeStatusType.INCOMPLETE
  ) {
    return (
      <div className="flex size-[52px] items-center justify-center rounded-2xl bg-red-800">
        <X className="size-7 text-white" />
      </div>
    );
  }
  return (
    <div className="flex size-[52px] items-center justify-center rounded-2xl bg-amber-500/80">
      <Clock className="size-7 text-white" />
    </div>
  );
};

interface Props {
  order: OTCTradeNormalized | null;
  onClose: () => void;
}

/** Detail sheet of one limit order; an OPEN order can be canceled from here. */
const OrderDetail = ({ order, onClose }: Props) => {
  const { userUuid } = useProfileUser();
  const invalidateAfterLimitOrder = useInvalidateAfterLimitOrder();
  const cancelOrder = useOtcCancelLimitOrder({
    mutation: {
      onSuccess: () => {
        // Canceling releases the blocked funds and closes the order.
        void invalidateAfterLimitOrder();
        toast.success("سفارش شما لغو شد.");
        onClose();
      },
      onError: () => {
        // The global toast shows why. The order may have filled or expired
        // meanwhile, so refetch and close the sheet showing the stale snapshot.
        void invalidateAfterLimitOrder();
        onClose();
      },
    },
  });

  const isOpen = order?.status_type === OTCTradeStatusType.OPEN;

  return (
    <DrawerOrModal
      open={!!order}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="جزئیات سفارش"
      hideTitle
      dialogContentClassName="lg:max-w-[420px]"
    >
      {order ? (
        <OrderDetailBody
          key={order.otc_trade_uuid}
          order={order}
          isOpen={isOpen}
          isCanceling={cancelOrder.isPending}
          onCancel={() => cancelOrder.mutate({ userUuid, tradeUuid: order.otc_trade_uuid })}
          onClose={onClose}
        />
      ) : null}
    </DrawerOrModal>
  );
};

export default OrderDetail;

const OrderDetailBody = ({
  order,
  isOpen,
  isCanceling,
  onCancel,
  onClose,
}: {
  order: OTCTradeNormalized;
  isOpen: boolean;
  isCanceling: boolean;
  onCancel: () => void;
  onClose: () => void;
}) => {
  const figures = limitOrderFigures(order);
  const { isBuy } = figures;
  const status = limitOrderStatus(order);
  const asset = currencyLabel(order.base_currency.code, order.base_currency.persian_name);
  const daysLeft = daysUntil(order.expires_at);
  const cancelReason = limitOrderCancelReason(order);
  const offline = useOfflineGate();
  // Cancel asks once more before it fires; the sheet remounts per order, so
  // this never carries over to another order.
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="flex w-full flex-col pb-4" dir="rtl">
      {isOpen ? (
        <div className="pt-2 text-xl font-bold text-foreground">جزئیات سفارش</div>
      ) : (
        <div className="flex flex-col items-center gap-4 pt-2">
          <StatusIcon status={order.status_type} />
          <div className="text-xl font-bold text-foreground">
            جزئیات سفارش {isBuy ? "خرید" : "فروش"} {asset}
          </div>
          <div
            className={cn(
              "rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium",
              status.className,
            )}
          >
            {status.label}
          </div>
        </div>
      )}

      <div className="mt-4 flex w-full flex-col">
        {isOpen ? (
          <>
            <Row title="نوع سفارش">
              <span
                className={cn("text-sm font-medium", isBuy ? "text-success" : "text-destructive")}
              >
                {isBuy ? "خرید" : "فروش"}
              </span>
            </Row>
            <Row title="وضعیت">
              <span className={cn("text-sm font-medium", status.className)}>{status.label}</span>
            </Row>
          </>
        ) : null}
        <Row title="قیمت سفارش">
          <Amount value={figures.limitPrice} unit="تومان" />
        </Row>
        <Row title="مقدار سفارش">
          <Amount value={figures.orderValue} unit="تومان" />
        </Row>
        <Row title={isBuy ? `مقدار ${asset} دریافتی` : "مقدار فروش"}>
          <Amount value={figures.grams} unit="گرم" />
        </Row>
        <Row title="کارمزد">
          <Amount value={figures.fee} unit="تومان" />
        </Row>
        {isOpen && daysLeft != null ? (
          <Row title="مدت اعتبار سفارش">
            <Amount value={daysLeft} unit="روز مانده" />
          </Row>
        ) : null}
        <Row title="زمان ثبت سفارش">
          <span className="text-sm font-medium text-foreground">
            {formatJalaliHistoryDateTime(order.created_at)}
          </span>
        </Row>
        {order.triggered_at ? (
          <Row title="زمان انجام سفارش">
            <span className="text-sm font-medium text-foreground">
              {formatJalaliHistoryDateTime(order.triggered_at)}
            </span>
          </Row>
        ) : null}
        {order.canceled_at ? (
          <Row title="زمان لغو سفارش">
            <span className="text-sm font-medium text-foreground">
              {formatJalaliHistoryDateTime(order.canceled_at)}
            </span>
          </Row>
        ) : null}
        {order.status_type === OTCTradeStatusType.EXPIRED && order.expires_at ? (
          <Row title="زمان انقضای سفارش">
            <span className="text-sm font-medium text-foreground">
              {formatJalaliHistoryDateTime(order.expires_at)}
            </span>
          </Row>
        ) : null}
        {cancelReason ? (
          <Row title="علت لغو">
            <span className="text-sm font-medium text-foreground">{cancelReason}</span>
          </Row>
        ) : null}
        <Row title={isBuy ? "مبلغ پرداختی" : "مبلغ دریافتی"} strong>
          <Amount value={figures.total} unit="تومان" strong />
        </Row>
      </div>

      {isOpen ? (
        <div className="mt-4 flex w-full items-start gap-2 rounded-lg border border-amber-500 p-4 text-amber-500">
          <CircleAlert className="mt-1 size-4 shrink-0" />
          <p className="text-sm leading-6 font-medium">
            {isBuy
              ? `مبلغ ${formatNumberWithCommas(figures.total)} تومان`
              : `مقدار ${formatNumberWithCommas(figures.grams)} گرم`}{" "}
            از دارایی {isBuy ? "تومانی" : asset} شما تا پایان اعتبار این سفارش از دسترس خارج است. هر
            زمان بخواهید می‌توانید سفارش را لغو کنید تا این مقدار دوباره در حسابتان فعال شود.
          </p>
        </div>
      ) : null}

      {isOpen && confirming ? (
        <div className="mt-6 flex w-full flex-col gap-3">
          <p className="text-center text-sm font-medium text-foreground">
            آیا از لغو این سفارش مطمئن هستید؟
          </p>
          <Button
            disabled={isCanceling || offline.isOffline}
            onClick={onCancel}
            className="w-full bg-destructive font-medium text-white hover:bg-destructive/90"
          >
            {isCanceling ? <Spinner className="size-4" /> : "بله، لغو سفارش"}
          </Button>
          {offline.notice}
          <Button
            variant="outline"
            disabled={isCanceling}
            onClick={() => setConfirming(false)}
            className="w-full font-medium"
          >
            خیر، بازگشت
          </Button>
        </div>
      ) : (
        <div className="mt-6 flex w-full flex-col gap-3">
          {isOpen ? (
            <Button
              variant="ghost"
              onClick={() => setConfirming(true)}
              className="w-full bg-destructive/10 font-medium text-destructive hover:bg-destructive/20 hover:text-destructive"
            >
              <X className="size-4" />
              لغو سفارش
            </Button>
          ) : null}
          <Button variant="outline" onClick={onClose} className="w-full font-medium">
            بازگشت
          </Button>
        </div>
      )}
    </div>
  );
};
