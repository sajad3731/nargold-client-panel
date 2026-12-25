import { useState } from "react";
import Link from "next/link";

import { Button, Gift, OctagonAlert } from "@nargold/uikit";

import ReferralRules from "./ReferralRules";

const ReferralHeader = () => {
  const [isReferralRulesModalOpen, setIsReferralRulesModalOpen] = useState(false);

  const closeReferralRulesModal = () => {
    setIsReferralRulesModalOpen(false);
  };

  const openReferralRulesModal = () => {
    setIsReferralRulesModalOpen(true);
  };
  return (
    <>
      <div className="flex w-full items-center justify-between py-5 lg:py-0">
        <div className="text-lg font-bold text-foreground lg:text-xl">دعوت از دوستان</div>
        <div className="hidden items-center gap-x-3 lg:flex">
          <Link href="/referral/rewards">
            <Button variant="outline" className="bg-transparent">
              <Gift className="h-4 w-4" />
              جایزه های دریافتی
            </Button>
          </Link>

          <Button variant="outline" className="bg-transparent" onClick={openReferralRulesModal}>
            <OctagonAlert className="h-4 w-4" />
            قوانین و مقررات
          </Button>
        </div>
      </div>
      <ReferralRules isOpen={isReferralRulesModalOpen} onClose={closeReferralRulesModal} />
    </>
  );
};

export default ReferralHeader;
