"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  ActivationStatusType,
  useApiRouterTypeFIATSearchBankAccounts,
  type BankAccountItemOutputDTOV1,
} from "@nargold/data";
import {
  Alert,
  AlertDescription,
  Button,
  ChevronDown,
  PlusIcon,
  pressable,
  Spinner,
  X,
} from "@nargold/uikit";
import { formatBankCardNumber } from "@nargold/utils";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useProfileUser } from "@/components/profile";
import { AddBankAccountModal } from "@/components/profile/modals";

interface BankAccountSelectProps {
  selectedAccountUuid: string | null;
  onSelect: (account: BankAccountItemOutputDTOV1) => void;
}

export function BankAccountSelect({ selectedAccountUuid, onSelect }: BankAccountSelectProps) {
  const { userUuid } = useProfileUser();

  const { data, isLoading, isError, refetch, isFetching } =
    useApiRouterTypeFIATSearchBankAccounts(userUuid);

  const accounts = useMemo<BankAccountItemOutputDTOV1[]>(() => {
    const items = data?.data?.items ?? [];
    return items
      .filter((a) => a.status_type === ActivationStatusType.ACTIVE)
      .sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned));
  }, [data]);

  const [isBankAccountsModalOpen, setIsBankAccountsModalOpen] = useState(false);
  const [isAddBankAccountModalOpen, setIsAddBankAccountModalOpen] = useState(false);

  const closeBankAccountModal = () => {
    setIsBankAccountsModalOpen(false);
  };

  const openAddBankAccountModal = () => {
    setIsAddBankAccountModalOpen(true);
    closeBankAccountModal();
  };

  const closeAddBankAccountModal = () => {
    setIsAddBankAccountModalOpen(false);
  };

  const selectedAccount = useMemo(
    () => accounts.find((a) => a.bank_account_uuid === selectedAccountUuid) ?? null,
    [accounts, selectedAccountUuid],
  );

  if (isLoading) {
    return (
      <div className="flex h-[68px] items-center justify-center">
        <Spinner className="size-5 text-muted-foreground" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive" dir="rtl" className="py-2">
        <AlertDescription className="flex items-center justify-between gap-3">
          <span>دریافت حساب‌های بانکی با خطا مواجه شد.</span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            تلاش مجدد
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <>
      <div className="w-full">
        <div className="text-sm font-medium text-foreground">حساب مقصد</div>
        <div
          className="mt-2 flex h-10 w-full cursor-pointer items-center justify-between rounded-md border border-input px-2"
          {...pressable(() => {
            setIsBankAccountsModalOpen(true);
          })}
        >
          {selectedAccount ? (
            <div className="flex items-center gap-x-3">
              <Image
                src={selectedAccount?.bank.logo_url}
                width={20}
                height={20}
                alt="bank-logo"
                className="h-5 w-5"
              />
              <div className="text-sm font-normal text-foreground">
                {selectedAccount?.sheba_number ?? selectedAccount?.card_number}
              </div>
            </div>
          ) : (
            <div className="text-sm font-medium text-muted-foreground">انتخاب حساب بانکی</div>
          )}
          <ChevronDown className="h-4 w-4 text-foreground" />
        </div>
      </div>

      <BankAccountsModal
        isOpen={isBankAccountsModalOpen}
        onClose={closeBankAccountModal}
        accounts={accounts}
        onSelect={onSelect}
        openAddBankAccountModal={openAddBankAccountModal}
      />

      <AddBankAccountModal
        open={isAddBankAccountModalOpen}
        onOpenChange={closeAddBankAccountModal}
        userUuid={userUuid}
      />
    </>
  );
}

const BankAccountsModal = ({
  isOpen,
  onClose,
  accounts,
  onSelect,
  openAddBankAccountModal,
}: {
  isOpen: boolean;
  onClose: () => void;
  accounts: BankAccountItemOutputDTOV1[];
  onSelect: (account: BankAccountItemOutputDTOV1) => void;
  openAddBankAccountModal: () => void;
}) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      showCloseButton={false}
      dialogContentClassName="max-w-[400px]"
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-primary">انتخاب مقصد</div>
          <button
            type="button"
            onClick={onClose}
            className="hidden h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none lg:flex"
            aria-label="بستن"
          >
            <X className="h-6 w-6" />
          </button>
          <Link href="/profile/banks" className="lg:hidden">
            <Button variant="outline">مدیریت حساب‌ها</Button>
          </Link>
        </div>
      }
    >
      <div className="max-h-[70dvh] w-full overflow-y-auto">
        <div className="flex w-full flex-col gap-y-4">
          {accounts.map((item) => (
            <div
              key={item.bank_account_uuid}
              className="relative w-full cursor-pointer overflow-hidden rounded-xl bg-primary-foreground p-6"
              {...pressable(() => {
                onSelect(item);
                onClose();
              })}
            >
              <div className="relative z-2 flex items-center justify-center gap-x-2">
                <Image
                  src={item.bank.logo_url}
                  alt="bank-logo"
                  width={20}
                  height={20}
                  className="h-5 w-5"
                />
                <div className="text-sm font-bold text-foreground">{item.bank.persian_name}</div>
              </div>

              <div className="relative z-2 mt-4 flex w-full items-center justify-center rounded-lg bg-background/40 p-2 backdrop-blur">
                <div style={{ direction: "ltr" }} className="text-base font-bold text-foreground">
                  {formatBankCardNumber(item.card_number ?? "")}
                </div>
              </div>

              {item.sheba_number && (
                <div className="relative z-2 mt-2 w-full text-center text-xs font-normal text-muted-foreground">
                  {item.sheba_number}
                </div>
              )}

              <Image
                src={item.bank.logo_url}
                alt="bank-logo"
                width={112}
                height={112}
                className="absolute -right-1 -bottom-1 h-28 w-28 opacity-80 blur-[30px]"
              />
            </div>
          ))}
        </div>
        <div className="mt-6 flex w-full items-center gap-x-2">
          <Button
            size="lg"
            variant="secondary"
            className="flex-1"
            onClick={openAddBankAccountModal}
          >
            <PlusIcon className="h-4 w-4" />
            افزودن حساب
          </Button>
          <Link className="hidden flex-1 lg:inline-block" href="/profile/banks">
            <Button size="lg" variant="secondary" className="w-full">
              مدیریت حساب‌ها
            </Button>
          </Link>
        </div>
      </div>
    </DrawerOrModal>
  );
};
