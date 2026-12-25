"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";

import {
  AccountType,
  ActivationStatusType,
  CurrencyType,
  dispatchApiError,
  getApiErrorMessage,
  KYCLevelType,
  useApiRouterTypeAUTHENTICATIONSendTotpByUser,
  useApiRouterTypeFIATConfirmInstantWithdraw,
  useApiRouterTypeFIATGetUserLimitationsNormalized,
  useApiRouterTypeFIATRequestInstantWithdrawSerialized,
  useApiRouterTypeFIATSearchBankAccounts,
  useApiRouterTypeFIATSearchFiatConfigs,
  useApiRouterTypeUSERGetRestrictionStatus,
  useLedgerGetUserBalance,
  UserTOTPType,
  type BankAccountItemOutputDTOV1,
} from "@nargold/data";
import { useLanguage } from "@nargold/i18n";
import { Button, Spinner } from "@nargold/uikit";
import {
  compareIrt,
  isAmountOverDailyRemaining,
  isZeroIrt,
  remainingDailyLimit,
  rialToIrt,
  type Irt,
} from "@nargold/utils";

import { useOfflineGate } from "@/components/offline-gate";
import { useProfileUser } from "@/components/profile";
import { useInvalidateAfterWithdraw } from "@/lib/api";
import { useBackStack } from "@/lib/back-stack";

import { AmountCard } from "./_components/amount-card";
import { BankAccountSelect } from "./_components/bank-account-select";
import { EmptyState } from "./_components/empty-state";
import { SummarySection } from "./_components/summary-section";
import { WithdrawHeader } from "./_components/withdraw-header";
import { selectInstantWithdrawConfig } from "./_data/fiat-config";
import { EMPTY_DRAFT, type WithdrawDraft, type WithdrawFeeConfig } from "./_data/types";

const sheetSkeleton = () => <div className="h-32 w-full animate-pulse rounded-md bg-muted" />;

const OtpSheet = dynamic(
  () => import("./_components/otp-sheet").then((m) => ({ default: m.OtpSheet })),
  { ssr: false, loading: sheetSkeleton },
);

const WithdrawRestrictionSheet = dynamic(
  () =>
    import("./_components/withdraw-restriction-sheet").then((m) => ({
      default: m.WithdrawRestrictionSheet,
    })),
  { ssr: false, loading: sheetSkeleton },
);

const KycRequiredSheet = dynamic(
  () =>
    import("@/components/kyc-required-sheet").then((m) => ({
      default: m.KycRequiredSheet,
    })),
  { ssr: false, loading: sheetSkeleton },
);

export default function WithdrawFiatPage() {
  const router = useRouter();
  const { goBack } = useBackStack();
  const invalidateAfterWithdraw = useInvalidateAfterWithdraw();
  const { locale } = useLanguage();
  // networkMode: 'online' PAUSES a mutation offline instead of failing it, so
  // an ungated CTA would spin forever and fire later. Refuse up front.
  const offline = useOfflineGate();
  const { userUuid, phoneNumber, kycLevel, isLoading: isLoadingProfile } = useProfileUser();

  const [draft, setDraft] = useState<WithdrawDraft>(EMPTY_DRAFT);
  const [otpOpen, setOtpOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [signature, setSignature] = useState("");
  const [nonceCode, setNonceCode] = useState("");

  const { data: bankAccountsData, isLoading: isLoadingAccounts } =
    useApiRouterTypeFIATSearchBankAccounts(userUuid);

  const { data: balanceData, isLoading: isLoadingBalance } = useLedgerGetUserBalance(
    userUuid,
    CurrencyType.IRR,
    AccountType.TRADE,
  );

  const { data: limitationsData, isLoading: isLoadingLimitations } =
    useApiRouterTypeFIATGetUserLimitationsNormalized(userUuid);

  const { data: fiatConfigsData, isLoading: isLoadingConfigs } =
    useApiRouterTypeFIATSearchFiatConfigs(userUuid);

  const { data: restrictionData, refetch: refetchRestriction } =
    useApiRouterTypeUSERGetRestrictionStatus(userUuid);

  const { mutateAsync: requestWithdraw, isPending: isRequestingWithdraw } =
    useApiRouterTypeFIATRequestInstantWithdrawSerialized();

  const { mutateAsync: confirmWithdraw, isPending: isConfirmingWithdraw } =
    useApiRouterTypeFIATConfirmInstantWithdraw();

  const { mutateAsync: sendTotp, isPending: isSendingTotp } =
    useApiRouterTypeAUTHENTICATIONSendTotpByUser();

  // The mutation's own pending flag drops as soon as `confirmWithdraw` resolves,
  // which is before the receipt route has painted. A transition keeps the OTP
  // sheet busy until the new route commits.
  const [isNavigating, startNavigation] = useTransition();

  const isSubmitting =
    isRequestingWithdraw || isConfirmingWithdraw || isSendingTotp || isNavigating;
  const totpSentRef = useRef(false);

  const requiresKyc = !isLoadingProfile && kycLevel === KYCLevelType.BASIC;

  const isRestricted = restrictionData?.data?.is_restricted ?? false;
  const restrictionExpiresAt = restrictionData?.data?.expires_at ?? null;
  const restrictionReasonType = restrictionData?.data?.reason_type ?? null;

  // Derived, not stateful: the gate must not be closable, so there is nothing
  // for the user to toggle. KYC takes precedence — one sheet at a time.
  const shouldOpenRestriction = isRestricted && !requiresKyc;

  const handleRestrictionExpired = useCallback(() => {
    void refetchRestriction();
  }, [refetchRestriction]);

  const balanceToman = useMemo<Irt>(() => {
    const available = balanceData?.data?.available;
    return available ? rialToIrt(available) : ("0" as Irt);
  }, [balanceData]);

  const dailyLimitToman = useMemo<Irt | null>(() => {
    const limitations = limitationsData?.data;
    if (!limitations) return "0" as Irt;
    return remainingDailyLimit(
      limitations.fiat_maximum_withdraw_amount_24h_irt,
      limitations.fiat_withdraw_total_amount_24h_irt,
    );
  }, [limitationsData]);

  // The IRR/INSTANT row — this screen calls the instant withdraw endpoints, so
  // no other transfer method's minimum or fee schedule applies here.
  const withdrawConfig = useMemo(
    () => selectInstantWithdrawConfig(fiatConfigsData?.data?.items),
    [fiatConfigsData],
  );

  const minWithdrawToman = useMemo<Irt>(
    () => rialToIrt(withdrawConfig?.minimum_withdraw_amount ?? "0"),
    [withdrawConfig],
  );

  // Fee = amount × withdraw_fee_percent, clamped to [min, max] fee. Config fee
  // amounts are in Rial → convert to Toman; the percent is a 0–1 ratio.
  const feeConfig = useMemo<WithdrawFeeConfig>(
    () => ({
      percent: withdrawConfig?.withdraw_fee_percent ?? "0",
      minToman: rialToIrt(withdrawConfig?.minimum_withdraw_fee_amount ?? "0"),
      maxToman: rialToIrt(withdrawConfig?.maximum_withdraw_fee_amount ?? "0"),
    }),
    [withdrawConfig],
  );

  const accounts = useMemo<BankAccountItemOutputDTOV1[]>(() => {
    const items = bankAccountsData?.data?.items ?? [];
    return items.filter((a) => a.status_type === ActivationStatusType.ACTIVE);
  }, [bankAccountsData]);

  const hasAccounts = accounts.length > 0;
  const isLoadingPage =
    isLoadingAccounts || isLoadingBalance || isLoadingLimitations || isLoadingConfigs;

  const handleBack = useCallback(() => {
    void goBack("/wallet");
  }, [goBack]);

  const handleAmountChange = useCallback((amount: Irt | null) => {
    setDraft((prev) => ({ ...prev, amountToman: amount }));
  }, []);

  const handleAccountSelect = useCallback((account: BankAccountItemOutputDTOV1) => {
    setDraft((prev) => ({ ...prev, destinationAccount: account }));
  }, []);

  const handleOtpSheetOpenChange = useCallback((open: boolean) => {
    setOtpOpen(open);
    if (!open) {
      setSignature("");
      setNonceCode("");
      totpSentRef.current = false;
    }
  }, []);

  const handleSendTotp = useCallback(async () => {
    await sendTotp({
      userUuid,
      data: { totp_type: UserTOTPType.FIAT_WITHDRAW },
    });
  }, [sendTotp, userUuid]);

  useEffect(() => {
    if (!otpOpen) {
      totpSentRef.current = false;
      return;
    }
    if (!userUuid || !signature || totpSentRef.current) return;
    totpSentRef.current = true;
    void handleSendTotp().catch((err) => {
      setSubmitError(
        getApiErrorMessage(err, "fa", "خطا در ارسال کد تایید. لطفاً دوباره تلاش کنید."),
      );
      totpSentRef.current = false;
    });
  }, [otpOpen, userUuid, signature, handleSendTotp]);

  const handleOtpConfirm = useCallback(
    async (totpCode: string) => {
      if (!signature || !nonceCode || totpCode.length !== 6) return;
      setSubmitError(null);
      try {
        const response = await confirmWithdraw({
          userUuid,
          data: {
            signature,
            nonce_code: nonceCode,
            totp_code: totpCode,
          },
        });
        handleOtpSheetOpenChange(false);

        // Balance, withdraw history and the remaining daily ceiling this very
        // form renders are all wrong now. Marking them stale is synchronous, so
        // the navigation below does not need to wait on the refetches.
        void invalidateAfterWithdraw();

        startNavigation(() => {
          router.push(`/withdraw/fiat/${response.data.fiat_withdraw_uuid}`);
        });
      } catch (err) {
        dispatchApiError(err, locale, "خطا در تأیید و ثبت برداشت. لطفاً دوباره تلاش کنید.", {
          // Already surfaced by the global QueryClient toaster.
          toast: () => {},
          fallback: () => {},
          alert: (message) => setSubmitError(message),
          validation: (message) => setSubmitError(message),
          action: (message) => setSubmitError(message),
        });
      }
    },
    [
      signature,
      nonceCode,
      confirmWithdraw,
      userUuid,
      router,
      handleOtpSheetOpenChange,
      locale,
      invalidateAfterWithdraw,
    ],
  );

  const handleOtpResend = useCallback(() => {
    totpSentRef.current = false;
    void handleSendTotp()
      .then(() => {
        totpSentRef.current = true;
        setSubmitError(null);
      })
      .catch((err) => {
        setSubmitError(
          getApiErrorMessage(err, "fa", "خطا در ارسال مجدد کد. لطفاً دوباره تلاش کنید."),
        );
      });
  }, [handleSendTotp]);

  const canSubmit =
    draft.destinationAccount !== null &&
    draft.amountToman !== null &&
    !isZeroIrt(draft.amountToman) &&
    (isZeroIrt(minWithdrawToman) || compareIrt(draft.amountToman, minWithdrawToman) >= 0) &&
    compareIrt(draft.amountToman, balanceToman) <= 0 &&
    !isAmountOverDailyRemaining(draft.amountToman, dailyLimitToman);

  const handleCta = useCallback(async () => {
    if (isRestricted || offline.isOffline) return;
    if (!canSubmit || !draft.destinationAccount || !draft.amountToman) return;

    setSubmitError(null);
    try {
      const response = await requestWithdraw({
        userUuid,
        data: {
          user_bank_account_uuid: draft.destinationAccount.bank_account_uuid,
          amount: draft.amountToman,
        },
      });
      setSignature(response.data.signature);
      setNonceCode(response.data.nonce_code);
      setOtpOpen(true);
    } catch (err) {
      setSubmitError(
        getApiErrorMessage(err, "fa", "خطا در ثبت درخواست برداشت. لطفاً دوباره تلاش کنید."),
      );
    }
  }, [canSubmit, isRestricted, offline.isOffline, draft, requestWithdraw, userUuid]);

  return (
    <div className="mx-auto w-full max-w-[412px]">
      <WithdrawHeader onBack={handleBack} />
      <div className="overflow-hidden rounded-3xl border-border/70 bg-background p-4 md:p-6 lg:shadow-card-md">
        <div className="flex flex-col gap-5" dir="rtl">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-bold tracking-tight text-foreground">برداشت تومان</h1>
            <p className="text-xs text-muted-foreground">مقدار برداشت و حساب مقصد را وارد کنید.</p>
          </div>

          {isLoadingPage && (
            <div className="flex min-h-[320px] items-center justify-center">
              <Spinner className="size-6 text-muted-foreground" />
            </div>
          )}
          {!isLoadingPage && !hasAccounts && <EmptyState />}
          {!isLoadingPage && !!hasAccounts && (
            <>
              <AmountCard
                amountToman={draft.amountToman}
                onAmountChange={handleAmountChange}
                balanceToman={balanceToman}
                dailyLimitToman={dailyLimitToman}
                minWithdrawToman={minWithdrawToman}
              />

              <BankAccountSelect
                selectedAccountUuid={draft.destinationAccount?.bank_account_uuid ?? null}
                onSelect={handleAccountSelect}
              />
            </>
          )}
        </div>

        {hasAccounts && !isLoadingPage && (
          <div className="fixed bottom-0 left-0 w-full p-4 md:static md:p-0">
            <div className="mt-8" dir="rtl">
              <SummarySection
                amountToman={draft.amountToman}
                dailyLimitToman={dailyLimitToman}
                feeConfig={feeConfig}
              />

              {submitError && <p className="mt-2 text-xs text-destructive">{submitError}</p>}

              {offline.notice}
            </div>

            <Button
              size="lg"
              className="mt-6! h-10 w-full md:h-14"
              onClick={() => void handleCta()}
              disabled={!canSubmit || isSubmitting || isRestricted || offline.isOffline}
            >
              {isRequestingWithdraw ? <Spinner className="size-4" /> : "درخواست برداشت"}
            </Button>
          </div>
        )}
      </div>

      {otpOpen && (
        <OtpSheet
          open={otpOpen}
          onOpenChange={handleOtpSheetOpenChange}
          phoneNumber={phoneNumber}
          onConfirm={(otpCode) => void handleOtpConfirm(otpCode)}
          onResend={handleOtpResend}
          isSubmitting={isSubmitting}
        />
      )}

      {shouldOpenRestriction && (
        <WithdrawRestrictionSheet
          open={shouldOpenRestriction}
          expiresAt={restrictionExpiresAt}
          reasonType={restrictionReasonType}
          onExpire={handleRestrictionExpired}
        />
      )}

      {requiresKyc && <KycRequiredSheet open={requiresKyc} />}
    </div>
  );
}
