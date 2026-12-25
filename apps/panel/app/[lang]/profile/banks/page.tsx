"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Clock, CreditCard, Plus, PlusIcon, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import {
  getApiErrorMessage,
  KYCLevelType,
  useApiRouterTypeFIATDeleteBankAccount,
  useApiRouterTypeFIATSearchBankAccounts,
  type BankAccountItemOutputDTOV1,
} from "@nargold/data";
import faPanel from "@nargold/i18n/locales/fa/panel.json";
import { Alert, AlertDescription, Button, Spinner } from "@nargold/uikit";

import { FeatureGuard } from "@/components/features";
import { BankAccountInfoCard } from "@/components/profile";
import { AddBankAccountModal } from "@/components/profile/modals/add-bank-account-modal";
import { DeleteBankAccountModal } from "@/components/profile/modals/delete-bank-account-modal";
import { useInvalidateBankAccounts } from "@/lib/api";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import { useKycLevelOneStatus } from "@/lib/kyc";

export default function ProfileBanksPage() {
  const {
    userUuid,
    kycLevel,
    isLoading: isLoadingProfile,
    status: kycStatus,
    resultHref,
  } = useKycLevelOneStatus();
  const isKycBasic = !isLoadingProfile && kycLevel === KYCLevelType.BASIC;
  const isKycPending = kycStatus === "pending";
  const pendingCopy = faPanel.verification.level1.pending;

  const { data, isLoading, isError, refetch, isFetching } =
    useApiRouterTypeFIATSearchBankAccounts(userUuid);

  const invalidateBankAccounts = useInvalidateBankAccounts();

  const {
    mutate: deleteBankAccount,
    isPending: isDeleting,
    variables: deletingVars,
  } = useApiRouterTypeFIATDeleteBankAccount(SUPPRESS_ERROR_TOAST);

  const [openAddBankAccountModal, setOpenAddBankAccountModal] = useState(false);
  // Keep a snapshot of the target account so the modal can stay mounted while
  // `deleteOpen` flips to false — deriving it from the list instead nulls it in
  // the same tick, so Vaul/Dialog unmounts and the close animation is skipped
  // (and after a successful delete the row is gone from `accounts` entirely).
  const [accountToDelete, setAccountToDelete] = useState<BankAccountItemOutputDTOV1 | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const accounts = useMemo<BankAccountItemOutputDTOV1[]>(() => {
    const items = data?.data?.items ?? [];
    return [...items].sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned));
  }, [data]);

  const handleConfirmDelete = useCallback(() => {
    const bankAccountUuid = accountToDelete?.bank_account_uuid;
    if (!bankAccountUuid || !userUuid) return;
    deleteBankAccount(
      { userUuid, bankAccountUuid },
      {
        onSuccess: () => {
          toast.success("حساب بانکی حذف شد.");
          setDeleteOpen(false);
          // Same list is rendered by the withdraw and deposit pickers, so
          // invalidate rather than refetch only the copy on this screen.
          void invalidateBankAccounts();
        },
        onError: (err) => {
          toast.error(getApiErrorMessage(err, "fa", "حذف حساب بانکی با خطا مواجه شد."));
        },
      },
    );
  }, [accountToDelete, userUuid, deleteBankAccount, invalidateBankAccounts]);

  return (
    <FeatureGuard feature="PROFILE_BANK">
      <div className="mx-auto flex w-full flex-col gap-6 lg:w-[686px]" dir="rtl">
        <div className="flex items-center justify-between">
          <p className="text-xl font-bold text-foreground">حساب‌های بانکی</p>
          {!isKycBasic && !isLoadingProfile ? (
            <Button
              variant="secondary"
              size="sm"
              className="gap-1.5"
              onClick={() => setOpenAddBankAccountModal(true)}
            >
              <Plus className="h-4 w-4" />
              افزودن حساب جدید
            </Button>
          ) : null}
        </div>

        {(isLoadingProfile || (!isKycBasic && isLoading)) && (
          <div className="flex min-h-60 items-center justify-center">
            <Spinner className="size-6 text-muted-foreground" />
          </div>
        )}
        {!(isLoadingProfile || (!isKycBasic && isLoading)) && isKycBasic && (
          <div className="flex h-[calc(100dvh-200px)] w-full flex-col items-center justify-center gap-4 lg:h-[30vh]">
            {isKycPending ? (
              <Clock className="h-10! w-10! stroke-1 text-amber-600" />
            ) : (
              <ShieldAlert className="h-10! w-10! stroke-1 text-muted-foreground" />
            )}
            <div className="flex flex-col gap-2">
              <p className="text-center text-xs font-semibold text-foreground">
                {isKycPending ? pendingCopy.badge : "نیاز به احراز هویت"}
              </p>
              <p className="max-w-[180px] text-center text-xs font-medium text-muted-foreground">
                {isKycPending
                  ? pendingCopy.profileDescription
                  : "شما برای دسترسی به این بخش نیاز به احراز هویت دارید."}
              </p>
            </div>
            <Button variant="secondary" size="sm" className="gap-1" asChild>
              <Link href={isKycPending ? resultHref : "/verification/level1/info"}>
                {isKycPending ? pendingCopy.viewStatus : "شروع احراز هویت"}
                <ChevronLeft className="h-4 w-4 stroke-1" />
              </Link>
            </Button>
          </div>
        )}
        {!(isLoadingProfile || (!isKycBasic && isLoading)) && !isKycBasic && isError && (
          <Alert variant="destructive">
            <AlertDescription className="flex items-center justify-between gap-3">
              <span>دریافت لیست حساب‌های بانکی با خطا مواجه شد.</span>
              <Button
                size="sm"
                variant="secondary"
                disabled={isFetching}
                onClick={() => void refetch()}
              >
                تلاش مجدد
              </Button>
            </AlertDescription>
          </Alert>
        )}
        {!(isLoadingProfile || (!isKycBasic && isLoading)) &&
          !isKycBasic &&
          !isError &&
          accounts.length === 0 && (
            <div className="flex h-[calc(100dvh-200px)] w-full flex-col items-center justify-center lg:h-[30vh]">
              <CreditCard className="h-10! w-10! stroke-1 text-muted-foreground" />
              <div className="mt-4 text-center text-xs font-semibold text-foreground">
                هنوز حساب بانکی ثبت نشده است.
              </div>
              <div className="mt-1 max-w-40 text-center text-xs font-medium text-muted-foreground">
                برای شروع واریز و برداشت ابتدا باید حساب بانکی را ثبت کنید.
              </div>
              <div className="fixed right-0 bottom-0 w-full p-4 lg:hidden">
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => setOpenAddBankAccountModal(true)}
                >
                  <PlusIcon className="h-4 w-4" />
                  افزودن حساب جدید
                </Button>
              </div>
            </div>
          )}
        {!(isLoadingProfile || (!isKycBasic && isLoading)) &&
          !isKycBasic &&
          !isError &&
          accounts.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {accounts.map((account) => {
                const isCurrentDeleting =
                  isDeleting && deletingVars?.bankAccountUuid === account.bank_account_uuid;
                return (
                  <BankAccountInfoCard
                    key={account.bank_account_uuid}
                    bankName={account.bank.persian_name}
                    bankLogoUrl={account.bank.logo_url}
                    cardNumber={account.card_number}
                    shebaNumber={account.sheba_number}
                    showDelete
                    isDeleting={isCurrentDeleting}
                    onDelete={() => {
                      setAccountToDelete(account);
                      setDeleteOpen(true);
                    }}
                    onAddCard={() => setOpenAddBankAccountModal(true)}
                  />
                );
              })}
            </div>
          )}

        {openAddBankAccountModal ? (
          <AddBankAccountModal
            open={openAddBankAccountModal}
            onOpenChange={setOpenAddBankAccountModal}
            userUuid={userUuid}
          />
        ) : null}

        {accountToDelete ? (
          <DeleteBankAccountModal
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
            bankName={accountToDelete.bank.persian_name}
            bankLogoUrl={accountToDelete.bank.logo_url}
            cardNumber={accountToDelete.card_number}
            shebaNumber={accountToDelete.sheba_number}
            isDeleting={isDeleting}
            onConfirm={handleConfirmDelete}
          />
        ) : null}
      </div>
    </FeatureGuard>
  );
}
