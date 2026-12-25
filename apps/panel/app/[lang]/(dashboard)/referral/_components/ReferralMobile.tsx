import { useState } from "react";
import dynamic from "next/dynamic";

import { Button, ChevronRight, EllipsisVertical } from "@nargold/uikit";

import { useBackStack } from "@/lib/back-stack";

import DefaultReferralCode from "./DefaultReferralCode";
import { LazyMount } from "./LazyMount";
import ReferralCodes from "./ReferralCodes";
import ReferralHeader from "./ReferralHeader";
import ReferralLevel from "./ReferralLevel";
import ReferralRewardAndSuccessfulInvitationsCards from "./ReferralRewardAndSuccessfulInvitationsCards";

// Swiper ships a large bundle for a carousel that is never above the fold; the
// placeholder fills the same fixed-height box its parent already reserves.
const ReferralBanner = dynamic(() => import("./ReferralBanner").then((m) => m.ReferralBanner), {
  ssr: false,
  loading: () => <div className="h-full w-full" />,
});
// Interaction-only: each chunk loads the first time its overlay opens.
const ShareBoxModal = dynamic(() => import("./ShareBoxModal"), { ssr: false });
const ReferralMobileMenu = dynamic(() => import("./ReferralMobileMenu"), {
  ssr: false,
});
const ReferralRules = dynamic(() => import("./ReferralRules"), { ssr: false });
const ReferralGuideModal = dynamic(() => import("./ReferralGuideModal"), {
  ssr: false,
});

const ReferralMobile = () => {
  const { goBack } = useBackStack();
  const [isShareBoxModalOpen, setIsShareBoxModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isReferralRulesModalOpen, setIsReferralRulesModalOpen] = useState(false);

  const [isReferralGuideModalOpen, setIsReferralGuideModalOpen] = useState(false);

  const closeReferralGuideModal = () => {
    setIsReferralGuideModalOpen(false);
  };

  const openReferralGuideModal = () => {
    setIsReferralGuideModalOpen(true);
  };

  const closeReferralRulesModal = () => {
    setIsReferralRulesModalOpen(false);
  };

  const openReferralRulesModal = () => {
    setIsReferralRulesModalOpen(true);
  };

  const openShareBox = () => {
    setIsShareBoxModalOpen(true);
  };

  const closeShareBox = () => {
    setIsShareBoxModalOpen(false);
  };

  const openMobileMenu = () => {
    setIsMobileMenuOpen(true);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="w-full px-4 pb-[148px]">
      <div className="flex w-full items-center justify-between py-5">
        <Button
          variant="ghost"
          className="h-5! p-0! hover:bg-transparent"
          onClick={() => {
            void goBack();
          }}
        >
          <ChevronRight className="h-4 w-4" />
          بازگشت
        </Button>
        <Button variant="ghost" className="h-6! p-0! hover:bg-transparent" onClick={openMobileMenu}>
          <EllipsisVertical className="h-6! w-6!" />
        </Button>
      </div>

      <ReferralHeader />

      <div className="mt-3 w-full">
        <ReferralLevel />
      </div>

      <div className="mt-6 mb-10 h-[187px] w-full">
        <ReferralBanner />
      </div>

      <div className="mt-4 w-full">
        <ReferralRewardAndSuccessfulInvitationsCards />
      </div>

      <div className="mt-7 w-full">
        <ReferralCodes openShareBox={openShareBox} />
      </div>

      <DefaultReferralCode openShareBox={openShareBox} />

      <LazyMount when={isShareBoxModalOpen}>
        <ShareBoxModal isOpen={isShareBoxModalOpen} onClose={closeShareBox} />
      </LazyMount>

      <LazyMount when={isMobileMenuOpen}>
        <ReferralMobileMenu
          isOpen={isMobileMenuOpen}
          onClose={closeMobileMenu}
          openReferralRulesModal={openReferralRulesModal}
          openReferralGuideModal={openReferralGuideModal}
        />
      </LazyMount>

      <LazyMount when={isReferralRulesModalOpen}>
        <ReferralRules isOpen={isReferralRulesModalOpen} onClose={closeReferralRulesModal} />
      </LazyMount>

      <LazyMount when={isReferralGuideModalOpen}>
        <ReferralGuideModal isOpen={isReferralGuideModalOpen} onClose={closeReferralGuideModal} />
      </LazyMount>
    </div>
  );
};

export default ReferralMobile;
