"use client";

import Image from "next/image";

import { useTheme } from "@nargold/uikit";

const MarketHeroSectionBackgroundImage = () => {
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <>
      <Image
        src="/assets/images/markets/markets-single-hero-1-low-2.webp"
        alt=""
        width={900}
        height={650}
        priority
        className="absolute bottom-0 z-[1] hidden h-[650px] w-auto max-w-none -translate-x-1/5 object-cover opacity-50 lg:block"
        style={{
          width: "auto",
          height: 650,
          ...(isLight ? { display: "none" } : undefined),
        }}
        sizes="(max-width: 1024px) 0px, 40vw"
      />
      <Image
        src="/assets/images/markets/markets-single-hero-2-low-2.webp"
        alt=""
        width={900}
        height={650}
        className="absolute bottom-0 z-[1] hidden h-[650px] w-auto max-w-none translate-x-1/5 object-cover opacity-50 lg:block"
        style={{
          width: "auto",
          height: 650,
          ...(isLight ? { display: "none" } : undefined),
        }}
        sizes="(max-width: 1024px) 0px, 40vw"
      />
    </>
  );
};

export default MarketHeroSectionBackgroundImage;
