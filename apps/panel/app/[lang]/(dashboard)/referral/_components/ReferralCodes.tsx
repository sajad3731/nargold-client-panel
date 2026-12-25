import { memo, useCallback, useState } from "react";
import dynamic from "next/dynamic";

import type { ReferralCodeItemOutputDTOV1 } from "@nargold/data";
import {
  Button,
  cn,
  CopyIcon,
  EllipsisIcon,
  InfoIcon,
  PlusIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  pressable,
  Share2,
  Skeleton,
  SquareIcon,
  SquarePenIcon,
  UsersIcon,
} from "@nargold/uikit";
// Every other referral screen reads the uikit hook; using the panel's duplicate
// here meant a second matchMedia subscription with its own state.
import { useIsMobile } from "@nargold/uikit/hooks/use-mobile";
import { decimalize } from "@nargold/utils";

import StatefulText from "@/components/stateful-text/StatefulText";
import { buildReferralInviteLink } from "@/lib/referrals/invite-link";

import { useCopy } from "../_lib/use-copy";
import { useReferralCodeDetail } from "../_lib/use-referral-code-detail";
import { useReferralCodes, useSetDefaultReferralCode } from "../_lib/use-referral-codes";
import { useReferralConfig } from "../_lib/use-referral-config";
import { LazyMount } from "./LazyMount";

// Both overlays are interaction-only; their chunks load on first open.
const NewReferralCodeModal = dynamic(() => import("./NewReferralCodeModal"), {
  ssr: false,
});
const ReferralCodeDetailDrawer = dynamic(() => import("./ReferralCodeDetailDrawer"), {
  ssr: false,
});

const header: { id: number; title: string; width?: string }[] = [
  {
    id: 1,
    title: "کد دعوت",
  },
  {
    id: 7,
    title: "عنوان کد دعوت",
  },
  {
    id: 2,
    title: "سهم شما",
  },
  {
    id: 3,
    title: "سهم دوستان",
  },
  {
    id: 4,
    title: "دعوت‌شده‌ها",
  },
  {
    id: 5,
    title: "پاداش دریافتی",
  },
  {
    id: 6,
    title: "",
    width: "w-[70px]!",
  },
];

interface Props {
  openShareBox: () => void;
}

const ReferralCodes = ({ openShareBox }: Props) => {
  const isMobile = useIsMobile();
  const [isNewReferralCodeModalOpen, setIsNewReferralCodeModalOpen] = useState(false);
  // Set while editing an existing code; the modal serves create and edit both.
  const [editingCodeUuid, setEditingCodeUuid] = useState<string | null>(null);

  const { codes, isLoading } = useReferralCodes();
  const { config } = useReferralConfig();
  const setDefaultCode = useSetDefaultReferralCode();
  const handleCopy = useCopy();

  // Stable identities keep the memoized rows from re-rendering (and their
  // per-row detail queries from re-subscribing) whenever a modal opens.
  const closeNewReferralCodeModal = useCallback(() => {
    setIsNewReferralCodeModalOpen(false);
    setEditingCodeUuid(null);
  }, []);

  const openNewReferralCodeModal = useCallback(() => {
    setEditingCodeUuid(null);
    setIsNewReferralCodeModalOpen(true);
  }, []);

  const openEditReferralCodeModal = useCallback((referBonusConfigUuid: string) => {
    setEditingCodeUuid(referBonusConfigUuid);
    setIsNewReferralCodeModalOpen(true);
  }, []);

  // Each code gets its own landing link; the API's default-code link is only
  // the fallback when no landing URL is configured.
  const fallbackInviteLink = config?.invite_link;
  const inviteLinkFor = useCallback(
    (referCode: string) => buildReferralInviteLink(referCode, fallbackInviteLink),
    [fallbackInviteLink],
  );

  const { mutate: setDefault } = setDefaultCode;
  const onSetDefault = useCallback(
    (referBonusConfigUuid: string) => setDefault({ referBonusConfigUuid }),
    [setDefault],
  );

  return (
    <>
      {isMobile ? (
        <ReferralCodesMobile
          openNewReferralCodeModal={openNewReferralCodeModal}
          openEditReferralCodeModal={openEditReferralCodeModal}
          openShareBox={openShareBox}
          handleCopy={handleCopy}
          codes={codes}
          isLoading={isLoading}
        />
      ) : (
        <ReferralCodesDesktop
          openNewReferralCodeModal={openNewReferralCodeModal}
          openEditReferralCodeModal={openEditReferralCodeModal}
          openShareBox={openShareBox}
          handleCopy={handleCopy}
          codes={codes}
          isLoading={isLoading}
          inviteLinkFor={inviteLinkFor}
          onSetDefault={onSetDefault}
        />
      )}
      <LazyMount when={isNewReferralCodeModalOpen}>
        <NewReferralCodeModal
          isOpen={isNewReferralCodeModalOpen}
          onClose={closeNewReferralCodeModal}
          referBonusConfigUuid={editingCodeUuid}
        />
      </LazyMount>
    </>
  );
};

export default ReferralCodes;

const ReferralCodesDesktop = ({
  openNewReferralCodeModal,
  openEditReferralCodeModal,
  openShareBox,
  handleCopy,
  codes,
  isLoading,
  inviteLinkFor,
  onSetDefault,
}: {
  openNewReferralCodeModal: () => void;
  openEditReferralCodeModal: (referBonusConfigUuid: string) => void;
  openShareBox: () => void;
  handleCopy: (label: string, value: string) => void;
  codes: ReferralCodeItemOutputDTOV1[];
  isLoading: boolean;
  inviteLinkFor: (referCode: string) => string;
  onSetDefault: (referBonusConfigUuid: string) => void;
}) => {
  return (
    <div className="w-full rounded-xl border border-muted bg-background p-6">
      <div className="flex w-full items-center justify-between">
        <div className="text-base font-bold text-foreground">کدهای دعوت شما</div>
        <Button onClick={openNewReferralCodeModal}>
          <PlusIcon className="h-4 w-4" />
          ساخت کد جدید
        </Button>
      </div>

      <div className="mt-6 flex w-full items-center gap-x-2">
        {header.map((item, index) => (
          <div
            key={item.id}
            className={cn(
              `${item.width ?? "flex-1"} text-sm font-medium text-muted-foreground`,
              index !== 0 && "text-center",
            )}
          >
            {item.title}
          </div>
        ))}
      </div>

      <div className="mt-2 w-full">
        {isLoading
          ? [1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex w-full items-center gap-x-2 border-b border-border py-6 last:border-none"
              >
                {header.map((cell, index) => (
                  <div
                    key={cell.id}
                    className={cn(cell.width ?? "flex-1", index !== 0 && "flex justify-center")}
                  >
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))}
              </div>
            ))
          : codes.map((code) => (
              <ReferralCodeRow
                key={code.refer_bonus_config_uuid}
                code={code}
                openShareBox={openShareBox}
                openEditReferralCodeModal={openEditReferralCodeModal}
                handleCopy={handleCopy}
                inviteLinkFor={inviteLinkFor}
                onSetDefault={onSetDefault}
              />
            ))}
      </div>
    </div>
  );
};

/**
 * One code row. The list payload has no invite count or earned bonus, so each
 * row pulls its own detail — hence a component per row rather than inline JSX.
 */
const ReferralCodeRow = memo(function ReferralCodeRow({
  code,
  openShareBox,
  openEditReferralCodeModal,
  handleCopy,
  inviteLinkFor,
  onSetDefault,
}: {
  code: ReferralCodeItemOutputDTOV1;
  openShareBox: () => void;
  openEditReferralCodeModal: (referBonusConfigUuid: string) => void;
  handleCopy: (label: string, value: string) => void;
  inviteLinkFor: (referCode: string) => string;
  onSetDefault: (referBonusConfigUuid: string) => void;
}) {
  const { detail } = useReferralCodeDetail(code.refer_bonus_config_uuid);

  return (
    <div className="flex w-full items-center gap-x-2 border-b border-border py-6 last:border-none">
      <div className="flex flex-1 items-center gap-x-1">
        <div className="text-sm font-medium text-foreground">{code.refer_code}</div>
        {code.is_default && (
          <div className="text-xs font-normal text-muted-foreground">(پیش ‌فرض)</div>
        )}
      </div>

      <div className="flex flex-1 items-center justify-center gap-x-1">
        <div className="text-center text-sm font-medium text-foreground">
          {!code.title || code.title === "" ? "کد دعوت" : code.title}
        </div>
      </div>

      <StatefulText isPercentage className="flex-1 text-center text-sm font-medium text-foreground">
        {decimalize(code.referrer_shear_percent).toFixed(0)}
      </StatefulText>

      <StatefulText isPercentage className="flex-1 text-center text-sm font-medium text-foreground">
        {decimalize(code.referee_shear_percent).toFixed(0)}
      </StatefulText>

      <div className="flex flex-1 items-center justify-center gap-x-2">
        <UsersIcon className="h-4 w-4 text-foreground" />
        <div className="text-sm font-medium text-foreground">{detail?.total_invited ?? "-"}</div>
      </div>

      <div className="flex flex-1 items-center justify-center gap-x-1">
        <StatefulText className="text-sm font-medium text-foreground">
          {detail?.total_bonus ?? null}
        </StatefulText>
        <div className="text-sm font-medium text-foreground">تومان</div>
      </div>

      <div className="flex w-[70px] flex-row-reverse">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" className="h-5! p-1!">
              <EllipsisIcon className="h-6! w-6!" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-4" align="end">
            <div className="flex w-40 flex-col items-start gap-y-4">
              <Button
                variant="ghost"
                className="h-5! p-0! hover:bg-transparent"
                onClick={openShareBox}
              >
                <Share2 className="h-4 w-4" />
                اشتراک گذاری
              </Button>

              <Button
                variant="ghost"
                className="h-5! p-0! hover:bg-transparent"
                onClick={() => {
                  handleCopy("لینک ثبت نام", inviteLinkFor(code.refer_code));
                }}
              >
                <CopyIcon className="h-4 w-4" />
                کپی لینک ثبت نام
              </Button>

              <Button
                variant="ghost"
                className="h-5! p-0! hover:bg-transparent"
                onClick={() => {
                  handleCopy("کد معرف", code.refer_code);
                }}
              >
                <CopyIcon className="h-4 w-4" />
                کپی کد معرف
              </Button>

              <Button
                variant="ghost"
                className="h-5! p-0! hover:bg-transparent"
                onClick={() => openEditReferralCodeModal(code.refer_bonus_config_uuid)}
              >
                <SquarePenIcon className="h-4 w-4" />
                ویرایش
              </Button>

              <Button
                variant="ghost"
                className="h-5! p-0! hover:bg-transparent"
                disabled={code.is_default}
                onClick={() => onSetDefault(code.refer_bonus_config_uuid)}
              >
                <SquareIcon className="h-4 w-4" />
                کد پیش فرض
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
});

const ReferralCodesMobile = ({
  openNewReferralCodeModal,
  openEditReferralCodeModal,
  openShareBox,
  handleCopy,
  codes,
  isLoading,
}: {
  openNewReferralCodeModal: () => void;
  openEditReferralCodeModal: (referBonusConfigUuid: string) => void;
  openShareBox: () => void;
  handleCopy: (label: string, value: string) => void;
  codes: ReferralCodeItemOutputDTOV1[];
  isLoading: boolean;
}) => {
  const [selectedCodeUuid, setSelectedCodeUuid] = useState<string | null>(null);

  const closeReferralCodeDetailDrawer = useCallback(() => {
    setSelectedCodeUuid(null);
  }, []);

  // Passing the uuid up (instead of a per-row closure) keeps the memoized items
  // stable across renders.
  const selectCode = useCallback(
    (referBonusConfigUuid: string) => setSelectedCodeUuid(referBonusConfigUuid),
    [],
  );

  return (
    <>
      <div className="w-full">
        <div className="flex w-full items-center justify-between">
          <div className="text-base font-semibold text-foreground">کدهای دعوت شما</div>

          <Button size="sm" variant="secondary" onClick={openNewReferralCodeModal}>
            ساخت کد دعوت
          </Button>
        </div>

        <div className="mt-3 flex w-full flex-col gap-y-3">
          {isLoading
            ? [1, 2].map((item) => <Skeleton key={item} className="h-[104px] w-full rounded-xl" />)
            : codes.map((code) => (
                <ReferralCodesMobileItem
                  key={code.refer_bonus_config_uuid}
                  code={code}
                  openShareBox={openShareBox}
                  onSelect={selectCode}
                  handleCopy={handleCopy}
                />
              ))}
        </div>
      </div>
      <LazyMount when={!!selectedCodeUuid}>
        <ReferralCodeDetailDrawer
          isOpen={!!selectedCodeUuid}
          onClose={closeReferralCodeDetailDrawer}
          openShareBox={openShareBox}
          referBonusConfigUuid={selectedCodeUuid}
          onEdit={openEditReferralCodeModal}
        />
      </LazyMount>
    </>
  );
};

const ReferralCodesMobileItem = memo(function ReferralCodesMobileItem({
  code,
  openShareBox,
  onSelect,
  handleCopy,
}: {
  code: ReferralCodeItemOutputDTOV1;
  openShareBox: () => void;
  onSelect: (referBonusConfigUuid: string) => void;
  handleCopy: (label: string, value: string) => void;
}) {
  return (
    <div
      className="w-full rounded-xl bg-primary-foreground p-4"
      {...pressable(() => onSelect(code.refer_bonus_config_uuid))}
    >
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-x-2">
          <div className="text-sm font-normal text-foreground">
            {!code.title || code.title === "" ? "کد دعوت" : code.title}
          </div>
          {code.is_default && (
            <div className="text-xs font-normal text-muted-foreground">(پیش ‌فرض)</div>
          )}
        </div>
        <div className="flex items-center gap-x-2">
          <div className="text-sm font-normal text-foreground">{code.refer_code}</div>
          <Button
            variant="ghost"
            className="h-4! w-4! p-0! hover:bg-transparent"
            onClick={(e) => {
              e.stopPropagation();
              handleCopy("کد دعوت", code.refer_code);
            }}
          >
            <CopyIcon className="h-4! w-4!" />
          </Button>
        </div>
      </div>

      <div className="mt-4 flex w-full items-center justify-between">
        <div className="flex items-center gap-x-2">
          <InfoIcon className="h-4 w-4 text-muted-foreground" />
          <div className="text-xs font-normal text-muted-foreground">
            ٪{decimalize(code.referrer_shear_percent).toFixed(0)} سهم شما{" "}
            {decimalize(code.referee_shear_percent).toFixed(0)}٪ سهم دوستان
          </div>
        </div>

        <Button
          variant="ghost"
          className="h-5! w-5! p-0! hover:bg-transparent"
          onClick={(e) => {
            e.stopPropagation();
            openShareBox();
          }}
        >
          <Share2 className="h-5! w-5! stroke-1 text-muted-foreground" />
        </Button>
      </div>
    </div>
  );
});
