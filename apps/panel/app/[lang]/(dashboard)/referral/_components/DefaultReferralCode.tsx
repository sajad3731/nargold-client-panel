import { useState } from "react";
import Image from "next/image";

import { Button, CircleHelp, Copy, CopyIcon, Share2, Skeleton } from "@nargold/uikit";
import { useIsMobile } from "@nargold/uikit/hooks/use-mobile";

import { useCopy } from "../_lib/use-copy";
import { useReferralConfig } from "../_lib/use-referral-config";
import ReferralGuideModal from "./ReferralGuideModal";

interface Props {
  openShareBox: () => void;
}

const DefaultReferralCode = ({ openShareBox }: Props) => {
  const isMobile = useIsMobile();
  const [isReferralGuideModalOpen, setIsReferralGuideModalOpen] = useState(false);
  const { config, inviteLink, isLoading } = useReferralConfig();

  const closeReferralGuideModal = () => {
    setIsReferralGuideModalOpen(false);
  };

  const openReferralGuideModal = () => {
    setIsReferralGuideModalOpen(true);
  };

  const handleCopy = useCopy();

  return (
    <>
      {isMobile ? (
        <DefaultReferralCodeMobile
          openShareBox={openShareBox}
          handleCopy={handleCopy}
          referCode={config?.refer_code}
          isLoading={isLoading}
        />
      ) : (
        <DefaultReferralCodeDesktop
          openShareBox={openShareBox}
          openReferralGuideModal={openReferralGuideModal}
          handleCopy={handleCopy}
          referCode={config?.refer_code}
          inviteLink={inviteLink}
          isLoading={isLoading}
        />
      )}

      <ReferralGuideModal isOpen={isReferralGuideModalOpen} onClose={closeReferralGuideModal} />
    </>
  );
};

export default DefaultReferralCode;

const DefaultReferralCodeDesktop = ({
  openShareBox,
  openReferralGuideModal,
  handleCopy,
  referCode,
  inviteLink,
  isLoading,
}: {
  openShareBox: () => void;
  openReferralGuideModal: () => void;
  handleCopy: (label: string, value: string) => void;
  referCode?: string;
  inviteLink: string;
  isLoading: boolean;
}) => {
  return (
    <div className="relative h-full w-full rounded-xl border border-muted bg-background p-6">
      <div className="flex w-full justify-between">
        <div>
          <div className="text-base font-bold text-foreground">کد دعوت پیش فرض</div>
          <div className="mt-2 text-xs font-normal text-muted-foreground">
            دعوت‌های جدید به‌صورت پیش‌فرض با این کد انجام می‌شوند.
          </div>
        </div>

        <Button
          variant="link"
          className="bg-transparent px-0! no-underline!"
          onClick={openReferralGuideModal}
        >
          <CircleHelp className="h-4 w-4" />
          راهنمای دعوت دوستان
        </Button>
      </div>

      <div className="mt-8 flex w-[344px] flex-col items-center pr-2 md:mx-auto lg:mx-0">
        <div className="text-sm font-normal text-foreground">کد دعوت شما</div>

        <div className="mt-3 flex items-center gap-x-2">
          {isLoading ? (
            <Skeleton className="h-8 w-32" />
          ) : (
            <div className="text-2xl font-medium text-foreground" dir="ltr">
              {referCode ?? "—"}
            </div>
          )}
          <Button
            variant="ghost"
            className="p-0! text-brand hover:bg-transparent!"
            disabled={!referCode}
            onClick={() => {
              if (referCode) handleCopy("کد دعوت", referCode);
            }}
          >
            <Copy className="h-5! w-5!" />
          </Button>
        </div>

        <div className="mt-6 flex w-full items-center justify-between gap-x-2 rounded-lg bg-muted px-4 py-3.5">
          {isLoading ? (
            <Skeleton className="h-5 flex-1" />
          ) : (
            <div className="truncate text-sm font-normal text-foreground" dir="ltr">
              {inviteLink !== "" ? inviteLink : "—"}
            </div>
          )}
          <Button
            variant="ghost"
            className="h-5! w-5! p-0! text-brand hover:bg-transparent!"
            disabled={inviteLink === ""}
            onClick={() => {
              if (inviteLink !== "") handleCopy("لینک", inviteLink);
            }}
          >
            <Copy className="h-5! w-5!" />
          </Button>
        </div>

        <Button size="default" className="mt-4 h-12! w-full" onClick={openShareBox}>
          <Share2 className="h-4 w-4" />
          اشتراک گذاری لینک دعوت
        </Button>
      </div>

      <Image
        src="/assets/images/referral/referral-default-code.webp"
        alt=""
        width={320}
        height={270}
        className="absolute bottom-0 left-0 hidden w-[320px] lg:block"
      />
    </div>
  );
};

const DefaultReferralCodeMobile = ({
  openShareBox,
  handleCopy,
  referCode,
  isLoading,
}: {
  openShareBox: () => void;
  handleCopy: (label: string, value: string) => void;
  referCode?: string;
  isLoading: boolean;
}) => {
  return (
    <div className="fixed right-0 bottom-0 z-5 w-full border-t border-muted bg-background p-4">
      <div className="flex w-full items-center justify-between rounded-lg bg-muted px-4 py-3">
        <div className="text-sm font-normal text-muted-foreground">کد دعوت شما</div>
        <div className="flex items-center gap-x-2">
          {isLoading ? (
            <Skeleton className="h-4 w-20" />
          ) : (
            <div className="text-sm font-normal text-foreground" dir="ltr">
              {referCode ?? "—"}
            </div>
          )}
          <Button
            variant="ghost"
            className="h-4! w-4! p-0! hover:bg-transparent"
            disabled={!referCode}
            onClick={() => {
              if (referCode) handleCopy("کد دعوت", referCode);
            }}
          >
            <CopyIcon className="h-4! w-4! text-brand" />
          </Button>
        </div>
      </div>

      <Button className="mt-4 w-full" onClick={openShareBox}>
        <Share2 className="h-4 w-4" />
        اشتراک گذاری لینک دعوت
      </Button>
    </div>
  );
};
