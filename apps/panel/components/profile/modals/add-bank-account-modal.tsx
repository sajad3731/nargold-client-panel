"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  getApiErrorMessage,
  getApiRouterTypeFIATGetBankAccountsQueryKey,
  useApiRouterTypeFIATAddCard,
  useApiRouterTypeFIATAddSheba,
  useApiRouterTypeFIATGetBankAccounts,
  type BankAccountOutputDTOV1,
} from "@nargold/data";
import {
  Alert,
  AlertDescription,
  Button,
  cn,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Spinner,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@nargold/uikit";
import {
  convertPersianNumberToEnglishNumber,
  createBankLookupFromConfig,
  digitsOnly,
  getBankFromCardNumber,
  getBankFromShebaNumber,
} from "@nargold/utils";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { FeatureBadge } from "@/components/features";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { useInvalidateBankAccounts } from "@/lib/api";
import { useFeature } from "@/lib/features";

interface AddBankAccountModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userUuid: string;
  /**
   * Optional post-add hook for callers that need the new account itself (to
   * preselect it, say). Refreshing the various bank-account lists is NOT a
   * caller's job — the modal invalidates them.
   */
  onSuccess?: (account: BankAccountOutputDTOV1) => void;
}

const CARD_NUMBER_PLACEHOLDER = "XXXX - XXXX - XXXX - XXXX";

function formatCardInput(digits: string): string {
  if (!digits) return "";

  const groups: string[] = [];
  for (let i = 0; i < 4 && i * 4 < digits.length; i++) {
    groups.push(digits.slice(i * 4, i * 4 + 4));
  }

  return groups.join("-");
}

function getCursorAfterDigitIndex(formatted: string, digitIndex: number): number {
  let digitsSeen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) {
      digitsSeen++;
      if (digitsSeen === digitIndex) return i + 1;
    }
  }
  return formatted.length;
}

function BankInputLogo({ logoUrl, bankName }: { logoUrl: string; bankName: string }) {
  return (
    <InputGroupAddon align="inline-start" className="absolute left-3">
      <RemoteLogoImage src={logoUrl} alt={bankName} size={20} fallbackText={bankName} />
    </InputGroupAddon>
  );
}

export const AddBankAccountModal = React.memo(function AddBankAccountModal({
  open,
  onOpenChange,
  userUuid,
  onSuccess,
}: AddBankAccountModalProps) {
  const [tab, setTab] = useState<"card" | "sheba">("card");
  // PROFILE_BANK_CARD / PROFILE_BANK_IBAN gate the two add-account methods:
  // HIDDEN removes the tab, DISABLED renders it inert with the API badge.
  const cardFeature = useFeature("PROFILE_BANK_CARD");
  const ibanFeature = useFeature("PROFILE_BANK_IBAN");
  const cardHidden = cardFeature.state.displayType === "HIDDEN";
  const cardDisabled = cardFeature.state.displayType === "DISABLED";
  const ibanHidden = ibanFeature.state.displayType === "HIDDEN";
  const ibanDisabled = ibanFeature.state.displayType === "DISABLED";
  const cardSelectable = !cardHidden && !cardDisabled;
  const ibanSelectable = !ibanHidden && !ibanDisabled;
  const [card, setCard] = useState("");
  const [sheba, setSheba] = useState("");
  const [error, setError] = useState<string | null>(null);
  const cardInputRef = useRef<HTMLInputElement>(null);

  const addCard = useApiRouterTypeFIATAddCard();
  const addSheba = useApiRouterTypeFIATAddSheba();
  // A new account shows up in the profile list, the withdraw destination picker
  // and the deposit source picker at once, so this modal dirties the cache
  // itself rather than relying on whichever screen happened to open it to
  // refetch.
  const invalidateBankAccounts = useInvalidateBankAccounts();
  const { data: bankAccountsConfigData } = useApiRouterTypeFIATGetBankAccounts({
    query: {
      queryKey: getApiRouterTypeFIATGetBankAccountsQueryKey(),
      staleTime: Infinity,
    },
  });

  const bankConfig = bankAccountsConfigData?.data;
  const bankLookup = useMemo(
    () => (bankConfig ? createBankLookupFromConfig(bankConfig) : null),
    [bankConfig],
  );

  const cardBankInfo = useMemo(
    () => (bankLookup ? getBankFromCardNumber(card, bankLookup) : null),
    [bankLookup, card],
  );

  const shebaBankInfo = useMemo(
    () => (bankLookup ? getBankFromShebaNumber(sheba, bankLookup) : null),
    [bankLookup, sheba],
  );

  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear the form when the modal closes
      setCard("");
      setSheba("");
      setError(null);
      setTab("card");
    }
  }, [open]);

  // Keep the active tab on a selectable method (a method may be HIDDEN or
  // DISABLED by the backend). Adjusted during render rather than in an effect
  // so no frame ever paints the disabled tab. Never re-derive parent
  // PROFILE_BANK from these.
  if (tab === "card" && !cardSelectable && ibanSelectable) {
    setTab("sheba");
  } else if (tab === "sheba" && !ibanSelectable && cardSelectable) {
    setTab("card");
  }

  const isValidCard = digitsOnly(card).length === 16;
  // Belt-and-braces: the input already converts, but validation must not depend
  // on that happening first.
  const isValidSheba = /^(IR)?\d{24}$/i.test(
    convertPersianNumberToEnglishNumber(sheba).replace(/\s/g, ""),
  );

  const handleSubmit = useCallback(() => {
    setError(null);
    if (!userUuid) return;
    if (tab === "card") {
      if (!isValidCard) return;
      addCard.mutate(
        {
          userUuid,
          data: { card_number: digitsOnly(card) },
        },
        {
          onSuccess: (res) => {
            void invalidateBankAccounts();
            onSuccess?.(res.data);
            onOpenChange(false);
          },
          onError: (err) => setError(getApiErrorMessage(err, "fa", "خطا در افزودن کارت.")),
        },
      );
      return;
    }
    if (!isValidSheba) return;
    const rawSheba = sheba.replace(/\s/g, "");
    addSheba.mutate(
      {
        userUuid,
        data: { sheba_number: rawSheba },
      },
      {
        onSuccess: (res) => {
          void invalidateBankAccounts();
          onSuccess?.(res.data);
          onOpenChange(false);
        },
        onError: (err) => setError(getApiErrorMessage(err, "fa", "خطا در افزودن شبا.")),
      },
    );
  }, [
    userUuid,
    tab,
    card,
    sheba,
    isValidCard,
    isValidSheba,
    addCard,
    addSheba,
    onSuccess,
    onOpenChange,
    invalidateBankAccounts,
  ]);

  const isPending = addCard.isPending || addSheba.isPending;

  const handleCardChange = useCallback((value: string) => {
    setCard(digitsOnly(value).slice(0, 16));
  }, []);

  const handleCardKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== "Backspace") return;

      const input = e.currentTarget;
      const start = input.selectionStart ?? 0;
      const end = input.selectionEnd ?? 0;
      if (start !== end) return;

      const formatted = formatCardInput(card);
      if (start > 0 && formatted[start - 1] === "-") {
        e.preventDefault();
        const digitIndex = digitsOnly(formatted.slice(0, start - 1)).length - 1;
        if (digitIndex < 0) return;

        const next = card.slice(0, digitIndex) + card.slice(digitIndex + 1);
        setCard(next);

        const nextFormatted = formatCardInput(next);
        const nextCursor = getCursorAfterDigitIndex(nextFormatted, digitIndex);
        requestAnimationFrame(() => {
          cardInputRef.current?.setSelectionRange(nextCursor, nextCursor);
        });
      }
    },
    [card],
  );

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title="افزودن حساب جدید"
      dialogContentClassName="max-w-[372px]"
    >
      <p className="text-xs text-muted-foreground">شماره شبا یا شماره کارت خود را وارد کنید.</p>
      <div className="mt-4 space-y-4">
        <Tabs value={tab} onValueChange={(v) => setTab(v as "card" | "sheba")}>
          <TabsList
            dir="rtl"
            className={cn(
              "grid w-full",
              !cardHidden && !ibanHidden ? "grid-cols-2" : "grid-cols-1",
            )}
          >
            {!cardHidden ? (
              <TabsTrigger value="card" disabled={cardDisabled}>
                شماره کارت
                {cardDisabled && cardFeature.state.badge ? (
                  <FeatureBadge badge={cardFeature.state.badge} />
                ) : null}
              </TabsTrigger>
            ) : null}
            {!ibanHidden ? (
              <TabsTrigger value="sheba" disabled={ibanDisabled}>
                شماره شبا
                {ibanDisabled && ibanFeature.state.badge ? (
                  <FeatureBadge badge={ibanFeature.state.badge} />
                ) : null}
              </TabsTrigger>
            ) : null}
          </TabsList>

          {!cardHidden ? (
            <TabsContent value="card" className="mt-4 space-y-3">
              <InputGroup className="h-11">
                {cardBankInfo?.logoUrl ? (
                  <BankInputLogo
                    logoUrl={cardBankInfo.logoUrl}
                    bankName={cardBankInfo.persianName}
                  />
                ) : null}
                <InputGroupInput
                  ref={cardInputRef}
                  type="text"
                  inputMode="numeric"
                  placeholder={CARD_NUMBER_PLACEHOLDER}
                  value={formatCardInput(card)}
                  onChange={(e) => handleCardChange(e.target.value)}
                  onKeyDown={handleCardKeyDown}
                  className={cn(
                    "h-11 text-center",
                    cardBankInfo && "pl-2",
                    card && !isValidCard && "border-destructive",
                  )}
                  dir="ltr"
                />
              </InputGroup>
            </TabsContent>
          ) : null}

          {!ibanHidden ? (
            <TabsContent value="sheba" className="mt-4 space-y-3">
              <InputGroup className="h-11">
                {shebaBankInfo?.logoUrl ? (
                  <BankInputLogo
                    logoUrl={shebaBankInfo.logoUrl}
                    bankName={shebaBankInfo.persianName}
                  />
                ) : null}
                <InputGroupInput
                  type="text"
                  inputMode="numeric"
                  placeholder="IRxxxxxxxxxxxxxxxxxxxxxxxx"
                  value={sheba}
                  onChange={(e) =>
                    setSheba(
                      convertPersianNumberToEnglishNumber(e.target.value)
                        .replace(/[^0-9IRir]/g, "")
                        .slice(0, 26),
                    )
                  }
                  className={cn(
                    "h-11 text-center placeholder:text-center",
                    shebaBankInfo && "pl-2",
                    sheba && !isValidSheba && "border-destructive",
                  )}
                  dir="ltr"
                />
              </InputGroup>
            </TabsContent>
          ) : null}
        </Tabs>

        {error && (
          <Alert variant="destructive" dir="rtl">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button
          className="h-11 w-full"
          disabled={
            isPending ||
            (tab === "card" && (!isValidCard || !cardSelectable)) ||
            (tab === "sheba" && (!isValidSheba || !ibanSelectable))
          }
          onClick={handleSubmit}
        >
          {isPending ? <Spinner className="h-4 w-4" /> : "افزودن"}
        </Button>
      </div>
    </DrawerOrModal>
  );
});
