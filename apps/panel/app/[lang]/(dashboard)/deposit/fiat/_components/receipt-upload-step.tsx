"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { Info, RefreshCw, Upload } from "lucide-react";

import { apiRouterTypeFIATUploadManualDepositReceipt } from "@nargold/data";
import { Alert, AlertDescription, Button, Input, Label } from "@nargold/uikit";
import { digitsOnly, formatIrt, isZeroIrt, parseIrt, type Irt } from "@nargold/utils";

import {
  RECEIPT_ALLOWED_MIME,
  RECEIPT_MAX_SIZE_BYTES,
  type ReceiptUploadState,
} from "../_data/types";
import { ReceiptDropzoneSkeleton } from "./receipt-dropzone-skeleton";

interface ReceiptUploadStepProps {
  userUuid: string;
  amountToman: Irt | null;
  trackingCode: string;
  receipt: ReceiptUploadState;
  errorMessage: string | null;
  onAmountChange: (amount: Irt | null) => void;
  onTrackingCodeChange: (trackingCode: string) => void;
  onReceiptChange: (state: ReceiptUploadState) => void;
  onErrorMessageChange: (message: string | null) => void;
}

const HINT = "فیش واریزی باید شامل اطلاعات مهم مثل مبلغ، نام و شماره پیگیری باشد.";

export function ReceiptUploadStep({
  userUuid,
  amountToman,
  trackingCode,
  receipt,
  errorMessage,
  onAmountChange,
  onTrackingCodeChange,
  onReceiptChange,
  onErrorMessageChange,
}: ReceiptUploadStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewUrl = receipt.kind === "preview" ? receipt.previewUrl : null;

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const triggerFileSelect = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;

      if (!(RECEIPT_ALLOWED_MIME as readonly string[]).includes(file.type)) {
        onErrorMessageChange("فرمت فایل مجاز نیست. از JPG، PNG یا TIFF استفاده کنید.");
        return;
      }
      if (file.size > RECEIPT_MAX_SIZE_BYTES) {
        onErrorMessageChange("حجم فایل بیش از ۵ مگابایت است.");
        return;
      }

      onErrorMessageChange(null);
      onReceiptChange({ kind: "loading" });
      const previewUrl = URL.createObjectURL(file);
      apiRouterTypeFIATUploadManualDepositReceipt(userUuid, {
        receipt: file,
      })
        .then((res) => {
          onReceiptChange({
            kind: "preview",
            file,
            previewUrl,
            fileUuid: res.data.file_uuid,
          });
        })
        .catch(() => {
          URL.revokeObjectURL(previewUrl);
          onReceiptChange({ kind: "empty" });
          onErrorMessageChange("بارگذاری تصویر فیش با خطا مواجه شد. دوباره تلاش کنید.");
        });
    },
    [onErrorMessageChange, onReceiptChange, userUuid],
  );

  const handleAmountChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const raw = event.target.value;
      if (raw === "") {
        onAmountChange(null);
        return;
      }
      const parsed = parseIrt(raw);
      onAmountChange(isZeroIrt(parsed) ? null : parsed);
    },
    [onAmountChange],
  );

  const handleTrackingChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const raw = digitsOnly(event.target.value);
      onTrackingCodeChange(raw.slice(0, 24));
    },
    [onTrackingCodeChange],
  );

  return (
    <div className="flex flex-col gap-4" dir="rtl">
      {errorMessage ? (
        <Alert variant="destructive" dir="rtl">
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="deposit-amount" className="text-xs font-medium text-foreground">
          مبلغ واریزی
        </Label>
        <div className="relative">
          <Input
            id="deposit-amount"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="۲۰۰,000,000 تومان"
            value={amountToman === null ? "" : formatIrt(amountToman)}
            onChange={handleAmountChange}
            className="h-11"
            dir="rtl"
          />
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs text-muted-foreground select-none">
            تومان
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="deposit-tracking" className="text-xs font-medium text-foreground">
          شماره پیگیری
        </Label>
        <Input
          id="deposit-tracking"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="۰۲۱۴۵۶۷۸۹۰۱"
          value={trackingCode}
          onChange={handleTrackingChange}
          className="h-11"
          dir="rtl"
        />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-foreground">تصویر فیش واریزی</p>

        <input
          ref={fileInputRef}
          type="file"
          accept={RECEIPT_ALLOWED_MIME.join(",")}
          className="hidden"
          onChange={handleFileChange}
        />

        <ReceiptDropzone state={receipt} onPickFile={triggerFileSelect} />

        <div className="flex items-center gap-2 text-right text-[11px] leading-4 text-muted-foreground">
          <Info className="size-4 shrink-0" />
          <span className="flex-1">{HINT}</span>
        </div>
      </div>
    </div>
  );
}

interface ReceiptDropzoneProps {
  state: ReceiptUploadState;
  onPickFile: () => void;
}

function ReceiptDropzone({ state, onPickFile }: ReceiptDropzoneProps) {
  if (state.kind === "loading") {
    return <ReceiptDropzoneSkeleton />;
  }

  if (state.kind === "preview") {
    return (
      <div className="relative h-[170px] w-full overflow-hidden rounded-xl border border-border bg-muted/40">
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview of the user's upload; next/image cannot optimize blob URLs */}
        <img
          src={state.previewUrl}
          alt="پیش‌نمایش فیش واریزی"
          className="size-full object-contain"
        />
        <div className="absolute bottom-2 left-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onPickFile}
            className="gap-1.5"
          >
            <RefreshCw className="size-4" />
            تغییر تصویر
          </Button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onPickFile}
      className="flex h-[170px] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 text-center text-muted-foreground transition-colors hover:border-muted-foreground/50 hover:bg-muted/50"
    >
      <Upload strokeWidth={1.5} className="size-6 text-foreground" />
      <p className="text-xs font-bold text-foreground">بارگذاری تصویر</p>
      <p className="text-[10px] text-muted-foreground">
        حداکثر 5 مگابایت و با فرمت‌های JPG, PNG, TIFF
      </p>
    </button>
  );
}
