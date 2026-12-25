import Link from "next/link";

import {
  CircleHelpIcon,
  Drawer,
  DrawerContent,
  DrawerTitle,
  GiftIcon,
  OctagonAlertIcon,
  pressable,
  UsersIcon,
} from "@nargold/uikit";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  openReferralRulesModal: () => void;
  openReferralGuideModal: () => void;
};

const ReferralMobileMenu = ({
  isOpen,
  onClose,
  openReferralRulesModal,
  openReferralGuideModal,
}: Props) => {
  return (
    <Drawer open={isOpen} onClose={onClose}>
      <DrawerContent className="w-full">
        {/* Radix requires a title on every dialog; this menu shows none, so it
            is screen-reader only. */}
        <DrawerTitle className="sr-only">منوی دعوت دوستان</DrawerTitle>
        <div className="flex w-full flex-col gap-y-4 px-4 pb-4">
          <Link
            href="/referral/rewards"
            className="flex w-full cursor-pointer items-center gap-x-2 py-2"
            onClick={onClose}
          >
            <GiftIcon className="h-6 w-6 stroke-1 text-muted-foreground" />
            <div className="text-sm font-medium text-foreground">جایزه های دریافتی</div>
          </Link>

          <Link
            href="/referral/invites"
            className="flex w-full cursor-pointer items-center gap-x-2 py-2"
            onClick={onClose}
          >
            <UsersIcon className="h-6 w-6 stroke-1 text-muted-foreground" />
            <div className="text-sm font-medium text-foreground">دوستان دعوت شده</div>
          </Link>

          <div
            className="flex w-full cursor-pointer items-center gap-x-2 py-2"
            {...pressable(() => {
              openReferralGuideModal();
              onClose();
            })}
          >
            <CircleHelpIcon className="h-6 w-6 stroke-1 text-muted-foreground" />
            <div className="text-sm font-medium text-foreground">راهنمای دعوت از دوستان</div>
          </div>

          <div
            className="flex w-full cursor-pointer items-center gap-x-2 py-2"
            {...pressable(() => {
              openReferralRulesModal();
              onClose();
            })}
          >
            <OctagonAlertIcon className="h-6 w-6 stroke-1 text-muted-foreground" />
            <div className="text-sm font-medium text-foreground">قوانین و مقررات</div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default ReferralMobileMenu;
