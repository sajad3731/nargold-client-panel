import React, { useEffect, useState } from "react";
import { X } from "lucide-react";

import {
  getApiErrorMessage,
  OTCDiscountType,
  useOtcGetValidatedOtcDiscountNormalized,
  type CurrencyType,
  type OTCDiscountNormalized,
  type TradeSideType,
} from "@nargold/data";
import { Button, Input, Spinner } from "@nargold/uikit";
import { decimalize, formatNumberWithCommas } from "@nargold/utils";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { SUPPRESS_QUERY_ERROR_TOAST } from "@/lib/api/query-client";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onApply: (code: string, discount: OTCDiscountNormalized) => void;
  initialCode?: string;
  userUuid: string;
  baseCurrency: CurrencyType;
  quoteCurrency: CurrencyType;
  side: TradeSideType;
}

/** "۱۰٪ کارمزد" for PERCENTAGE, "۵٬۰۰۰ تومان" for FIXED. */
const discountSummary = (discount: OTCDiscountNormalized): string => {
  if (discount.discount_type === OTCDiscountType.PERCENTAGE) {
    const percent = decimalize(discount.value).times(100).toFixed();
    return `${formatNumberWithCommas(percent)}٪ تخفیف روی کارمزد`;
  }
  return `${formatNumberWithCommas(discount.value)} تومان تخفیف روی کارمزد`;
};

const DiscountCodeModal = ({
  isOpen,
  onClose,
  onApply,
  initialCode = "",
  userUuid,
  baseCurrency,
  quoteCurrency,
  side,
}: Props) => {
  const [code, setCode] = useState(initialCode);
  // The code the user submitted for validation — the query key. Editing the
  // input clears it so a stale verdict is never shown next to a new code.
  const [submittedCode, setSubmittedCode] = useState("");

  const validation = useOtcGetValidatedOtcDiscountNormalized(
    userUuid,
    baseCurrency,
    quoteCurrency,
    side,
    submittedCode,
    {
      query: {
        enabled: !!userUuid && !!submittedCode,
        // A verdict is only meaningful at submit time; never serve a cached one.
        staleTime: 0,
        gcTime: 0,
        retry: false,
        ...SUPPRESS_QUERY_ERROR_TOAST.query,
      },
    },
  );

  const discount = submittedCode ? validation.data?.data : undefined;

  // Apply as soon as the backend accepts the code, then hand control back to
  // the proforma, which re-prices with `discount_code` attached.
  useEffect(() => {
    if (!submittedCode || !discount) return;
    onApply(submittedCode, discount);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onApply identity is not stable across parent renders; key off the verdict
  }, [submittedCode, discount]);

  // Reopening starts from the currently applied code with no stale verdict.
  useEffect(() => {
    if (!isOpen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset the input each time the modal opens
    setCode(initialCode);
    setSubmittedCode("");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset only on open; initialCode is read at that moment
  }, [isOpen]);

  const errorMessage =
    submittedCode && validation.isError
      ? getApiErrorMessage(validation.error, "fa", "کد تخفیف معتبر نیست.")
      : null;

  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      title={
        <div className="flex w-full justify-between">
          <div className="text-xl font-bold text-primary">کد تخفیف</div>
          <button
            type="button"
            onClick={onClose}
            className="h-6! w-6! border-none! text-foreground transition-colors outline-none!"
            aria-label="بستن"
          >
            <X className="h-5! w-5!" />
          </button>
        </div>
      }
      dialogContentClassName="w-full lg:max-w-[370px]"
      showCloseButton={false}
    >
      <div className="w-full">
        <p className="text-xs font-normal text-muted-foreground">
          کد تخفیف خود را وارد کنید تا بر روی کارمزد خرید اعمال کنیم.
        </p>
        <div className="mt-6 text-sm font-medium text-foreground">کد تخفیف خود را وارد کنید</div>
        <Input
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            // Any edit invalidates the previous verdict.
            setSubmittedCode("");
          }}
          className="mt-2 h-10 w-full"
          placeholder="کد را اینجا وارد کنید"
          aria-invalid={!!errorMessage}
        />
        {errorMessage && (
          <div className="mt-2 text-xs font-normal text-destructive">{errorMessage}</div>
        )}
        {discount && (
          <div className="mt-2 text-xs font-normal text-success">{discountSummary(discount)}</div>
        )}
        <Button
          className="mt-4 w-full bg-primary text-primary-foreground"
          disabled={code.trim() === "" || validation.isFetching}
          onClick={() => setSubmittedCode(code.trim())}
        >
          {validation.isFetching ? <Spinner className="h-4 w-4" /> : "بررسی کد"}
        </Button>
      </div>
    </DrawerOrModal>
  );
};

export default DiscountCodeModal;
