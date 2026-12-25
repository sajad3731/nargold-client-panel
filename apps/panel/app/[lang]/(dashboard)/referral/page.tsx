"use client";

import { useIsMobile } from "@nargold/uikit/hooks/use-mobile";

import ReferralDesktop from "./_components/ReferralDesktop";
import ReferralMobile from "./_components/ReferralMobile";

const ReferralPage = () => {
  const isMpbile = useIsMobile();
  return <div className="w-full">{isMpbile ? <ReferralMobile /> : <ReferralDesktop />}</div>;
};

export default ReferralPage;
