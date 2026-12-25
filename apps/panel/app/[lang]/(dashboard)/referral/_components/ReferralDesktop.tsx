import { useState } from "react";
import dynamic from "next/dynamic";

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
// Interaction-only: its chunk loads the first time the share sheet opens.
const ShareBoxModal = dynamic(() => import("./ShareBoxModal"), { ssr: false });

const ReferralDesktop = () => {
  const [isShareBoxModalOpen, setIsShareBoxModalOpen] = useState(false);

  const openShareBox = () => {
    setIsShareBoxModalOpen(true);
  };

  const closeShareBox = () => {
    setIsShareBoxModalOpen(false);
  };

  return (
    <div className="w-full lg:py-8">
      <div className="mx-auto w-full max-w-[1072px] px-4">
        <ReferralHeader />

        <div className="mt-6 flex w-full items-stretch gap-x-6">
          <div className="w-[330px] shrink-0">
            <ReferralLevel />
          </div>

          <div className="flex-1">
            <DefaultReferralCode openShareBox={openShareBox} />
          </div>
        </div>

        <div className="mt-8 flex w-full items-stretch gap-x-6">
          <div className="w-[330px] shrink-0">
            <ReferralRewardAndSuccessfulInvitationsCards />
          </div>

          <div className="h-[158px] flex-1 overflow-hidden">
            <ReferralBanner />
          </div>
        </div>

        <div className="mt-8 w-full">
          <ReferralCodes openShareBox={openShareBox} />
        </div>
      </div>

      <LazyMount when={isShareBoxModalOpen}>
        <ShareBoxModal isOpen={isShareBoxModalOpen} onClose={closeShareBox} />
      </LazyMount>
    </div>
  );
};

export default ReferralDesktop;
