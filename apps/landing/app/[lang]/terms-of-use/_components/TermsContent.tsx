"use client";

import { useIsMobile } from "@/lib/hooks/useIsMobile";

import Desktop from "./Desktop";
import Mobile from "./Mobile";

const TermsContent = () => {
  const isMobie = useIsMobile();
  return <div className="w-full">{isMobie ? <Mobile /> : <Desktop />}</div>;
};

export default TermsContent;
