"use client";

import {
  Alert,
  AlertDescription,
  Button,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Label,
  Spinner,
} from "@nargold/uikit";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@nargold/utils";

import { DrawerOrModal } from "@/components/drawer-or-modal";

export interface ChangePasswordOtpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  otp: string;
  onOtpChange: (value: string) => void;
  onConfirm: (otpCode?: string) => void;
  onResend: () => void;
  remainingSeconds: number;
  isPending: boolean;
  isConfirmPending: boolean;
  isResendPending: boolean;
  error: string | null;
}

export function ChangePasswordOtpModal({
  open,
  onOpenChange,
  otp,
  onOtpChange,
  onConfirm,
  onResend,
  remainingSeconds,
  isPending,
  isConfirmPending,
  isResendPending,
  error,
}: ChangePasswordOtpModalProps) {
  return (
    <>
      <DrawerOrModal
        open={open}
        onOpenChange={(nextOpen) => {
          if (isPending) return;
          onOpenChange(nextOpen);
        }}
        title="تأیید تغییر رمز عبور"
        dialogContentClassName="max-w-[372px]"
      >
        <div className="space-y-4" dir="rtl">
          <p className="text-sm text-muted-foreground">کد تأیید ارسال شده را وارد کنید.</p>

          <div className="flex flex-col space-y-1">
            <Label className="text-sm font-medium">کد تایید یک بار مصرف</Label>
            <InputOTP
              // eslint-disable-next-line jsx-a11y/no-autofocus -- single-purpose step: the code/phone field is the only thing to fill in
              autoFocus
              id="change-password-otp"
              maxLength={6}
              pattern={REGEXP_LOCALIZED_DIGITS}
              className="w-full"
              value={otp}
              onChange={(value) => onOtpChange(digitsOnly(value).slice(0, 6))}
              onComplete={(value: string) => onConfirm(digitsOnly(value))}
              disabled={isPending}
              pushPasswordManagerStrategy="none"
              name="otp"
            >
              <InputOTPGroup className="flex w-full flex-row-reverse">
                <InputOTPSlot className="w-full" index={0} />
                <InputOTPSlot className="w-full" index={1} />
                <InputOTPSlot className="w-full" index={2} />
                <InputOTPSlot className="w-full" index={3} />
                <InputOTPSlot className="w-full" index={4} />
                <InputOTPSlot className="w-full" index={5} />
              </InputOTPGroup>
            </InputOTP>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="ml-auto text-muted-foreground"
              disabled={remainingSeconds > 0 || isResendPending || isPending}
              onClick={onResend}
            >
              {isResendPending && <Spinner className="h-3 w-3" />}
              {!isResendPending &&
                (remainingSeconds > 0 ? `ارسال مجدد کد (${remainingSeconds})` : "ارسال مجدد کد")}
            </Button>
          </div>

          <Button
            className="w-full"
            disabled={otp.length !== 6 || isPending}
            onClick={() => onConfirm()}
          >
            {isConfirmPending ? <Spinner className="h-4 w-4" /> : "ثبت"}
          </Button>
        </div>
      </DrawerOrModal>

      {error && open && (
        <Alert variant="destructive" dir="rtl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </>
  );
}
