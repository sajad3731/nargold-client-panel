"use client";

import React, { useCallback, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  getApiErrorMessage,
  KYCLevelType,
  TransferMethodType,
  type BankAccountItemOutputDTOV1,
} from "@nargold/data";
import { Button, cn, Spinner } from "@nargold/uikit";
import { isZeroIrt, type Irt } from "@nargold/utils";

import { KycRequiredSheet } from "@/components/kyc-required-sheet";
import { useOfflineGate } from "@/components/offline-gate";
import { useProfileUser } from "@/components/profile";
import { useResetOnActivityHide } from "@/hooks/use-reset-on-activity-hide";
import { useInvalidateAfterDeposit } from "@/lib/api";
import { useBackStack } from "@/lib/back-stack";

import { getStepHeader, getTotalSteps, type ActiveDepositStep } from "../_data/flow-config";
import type { DepositFlowKind } from "../_data/platform-account";
import { submitFiatDeposit } from "../_data/submit-deposit";
import {
  EMPTY_DRAFT,
  type DepositDraft,
  type DestinationAccount,
  type DestinationVariant,
  type ReceiptUploadState,
} from "../_data/types";
import { DepositGuideSheet } from "./deposit-guide-sheet";
import { DepositHeader } from "./deposit-header";
import { DepositStepProgress } from "./deposit-step-progress";
import { DestinationInfoStep } from "./destination-info-step";
import { ReceiptUploadStep } from "./receipt-upload-step";
import { SelectSourceStep } from "./select-source-step";

interface DepositFlowPageProps {
  flowKind: DepositFlowKind;
  transferMethodTypes: TransferMethodType[];
  destinationVariant: DestinationVariant;
}

export function DepositFlowPage({
  flowKind,
  transferMethodTypes,
  destinationVariant,
}: DepositFlowPageProps) {
  const router = useRouter();
  const { goBack } = useBackStack();
  const { userUuid, kycLevel, isLoading: isLoadingProfile } = useProfileUser();
  // Submitting a deposit receipt offline would pause, not fail — gate it.
  const offline = useOfflineGate();

  const requiresKyc = !isLoadingProfile && kycLevel === KYCLevelType.BASIC;

  const [step, setStep] = useState<ActiveDepositStep>("select");
  const [draft, setDraft] = useState<DepositDraft>(EMPTY_DRAFT);
  const [guideOpen, setGuideOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const invalidateAfterDeposit = useInvalidateAfterDeposit();
  // `setIsSubmitting(false)` in the `finally` below fires as soon as the POST
  // resolves, which is before the receipt route paints. A transition covers the
  // remaining gap so the CTA never goes idle mid-navigation.
  const [isNavigating, startNavigation] = useTransition();

  const resetVisitState = useCallback(() => {
    setStep("select");
    setDraft(EMPTY_DRAFT);
    setGuideOpen(false);
    setSubmitError(null);
    setIsSubmitting(false);
  }, []);

  useResetOnActivityHide(resetVisitState);

  const isAutoFlow = useMemo(() => {
    if (!draft.destination) return flowKind === "card-to-card";
    return draft.destination.transferMethodType !== TransferMethodType.MANUAL;
  }, [draft.destination, flowKind]);

  const totalSteps = getTotalSteps(flowKind, isAutoFlow);
  const stepHeader = getStepHeader(flowKind, step, isAutoFlow);

  const handleBack = useCallback(() => {
    if (step === "receipt") {
      setStep("info");
      return;
    }
    if (step === "info") {
      setStep("select");
      return;
    }
    void goBack("/wallet");
  }, [goBack, step]);

  const handleSelectAccount = useCallback((account: BankAccountItemOutputDTOV1) => {
    setDraft((prev) => ({ ...prev, sourceAccount: account }));
    setStep("info");
  }, []);

  const handleDestinationLoaded = useCallback((destination: DestinationAccount) => {
    setDraft((prev) => ({ ...prev, destination }));
  }, []);

  const handleAmountChange = useCallback((amount: Irt | null) => {
    setDraft((prev) => ({ ...prev, amountToman: amount }));
  }, []);

  const handleTrackingChange = useCallback((trackingCode: string) => {
    setDraft((prev) => ({ ...prev, trackingCode }));
  }, []);

  const handleReceiptChange = useCallback((receipt: ReceiptUploadState) => {
    setDraft((prev) => ({ ...prev, receipt }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (
      !draft.sourceAccount ||
      !draft.destination ||
      draft.amountToman === null ||
      isZeroIrt(draft.amountToman) ||
      draft.receipt.kind !== "preview"
    ) {
      return;
    }
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await submitFiatDeposit({
        userUuid,
        sourceAccount: draft.sourceAccount,
        platformBankAccountConfigUuid: draft.destination.platform_bank_account_config_uuid,
        receiptFileUuid: draft.receipt.fileUuid,
        amountToman: draft.amountToman,
        trackingCode: draft.trackingCode,
      });
      // This call bypasses React Query (it is a plain fetcher, not a mutation
      // hook), so nothing else would ever dirty the deposit list, the balance
      // or the remaining ceiling.
      void invalidateAfterDeposit();
      startNavigation(() => {
        router.push(`/deposit/fiat/${res.trackingId}`);
      });
    } catch (_error) {
      setSubmitError(
        getApiErrorMessage(_error, "fa", "ثبت واریز با خطا مواجه شد. لطفاً دوباره تلاش کنید."),
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [draft, userUuid, router, invalidateAfterDeposit]);

  const handleAutoFlowConfirm = useCallback(() => {
    router.push(`/deposit/fiat/awaiting?flow=${flowKind}`);
  }, [router, flowKind]);

  const isReceiptValid = useMemo(() => {
    return (
      draft.sourceAccount !== null &&
      draft.destination !== null &&
      draft.amountToman !== null &&
      !isZeroIrt(draft.amountToman) &&
      draft.receipt.kind === "preview"
    );
  }, [draft]);

  const ctaDisabled = (() => {
    if (offline.isOffline) return true;
    if (step === "info") return draft.destination === null;
    if (step === "receipt") return !isReceiptValid || isSubmitting || isNavigating;
    return false;
  })();

  const ctaLabel = (() => {
    if (step === "info") return "واریز کردم";
    if (step === "receipt") return "ثبت فیش واریزی";
    return "";
  })();

  const handleCta = useCallback(() => {
    if (step === "info") {
      if (isAutoFlow) {
        handleAutoFlowConfirm();
        return;
      }
      setStep("receipt");
      return;
    }
    if (step === "receipt") {
      void handleSubmit();
    }
  }, [step, isAutoFlow, handleSubmit, handleAutoFlowConfirm]);

  return (
    <div className={cn("mx-auto w-full", step === "select" ? "max-w-[686px]" : "max-w-[404px]")}>
      <DepositHeader onBack={handleBack} onHelp={() => setGuideOpen(true)} />

      <div className="flex flex-col overflow-hidden rounded-3xl bg-background px-4 md:p-6 md:shadow-card-md">
        <div className="flex min-h-[calc(100dvh-60px)] flex-col gap-5 md:min-h-auto">
          <DepositStepProgress
            title={stepHeader.title}
            description={stepHeader.description}
            step={stepHeader.step}
            totalSteps={totalSteps}
          />

          {step === "select" ? (
            <SelectSourceStep
              selectedAccountUuid={draft.sourceAccount?.bank_account_uuid ?? null}
              onSelect={handleSelectAccount}
            />
          ) : null}

          {step === "info" ? (
            <DestinationInfoStep
              destination={draft.destination}
              transferMethodTypes={transferMethodTypes}
              variant={destinationVariant}
              onLoaded={handleDestinationLoaded}
            />
          ) : null}

          {step === "receipt" ? (
            <ReceiptUploadStep
              userUuid={userUuid}
              amountToman={draft.amountToman}
              trackingCode={draft.trackingCode}
              receipt={draft.receipt}
              errorMessage={submitError}
              onAmountChange={handleAmountChange}
              onTrackingCodeChange={handleTrackingChange}
              onReceiptChange={handleReceiptChange}
              onErrorMessageChange={setSubmitError}
            />
          ) : null}
        </div>

        {step !== "select" ? (
          <div className="fixed bottom-0 left-0 mt-4 w-full bg-background p-4 md:static md:p-0">
            <Button size="lg" className="h-11 w-full" onClick={handleCta} disabled={ctaDisabled}>
              {isSubmitting || isNavigating ? <Spinner className="size-4" /> : ctaLabel}
            </Button>
            {offline.notice}
          </div>
        ) : null}
      </div>

      <DepositGuideSheet open={guideOpen} onOpenChange={setGuideOpen} flowKind={flowKind} />

      <KycRequiredSheet open={requiresKyc} />
    </div>
  );
}
