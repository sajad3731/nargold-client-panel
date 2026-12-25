import Image from "next/image";

import { Button } from "@nargold/uikit";

import { SignupLink } from "@/app/[lang]/_components/signup-link";

import ReferralHeroRewardCards from "./ReferralHeroRewardCards";

const ReferralHeroSection = () => {
  return (
    <div className="w-full px-4">
      <div className="relative mx-auto flex h-[450px] w-full items-center justify-center overflow-hidden rounded-2xl lg:h-[550px] lg:max-w-[1424px]">
        <Image
          src="/assets/images/referral/hero/referral-hero-light-low.webp"
          width={2848}
          height={1108}
          loading="eager"
          className="absolute top-0 right-0 z-1 h-full w-full object-cover object-center"
          alt=""
        />
        <Image
          src="/assets/images/referral/hero/Visual.png"
          width={1424}
          height={554}
          loading="eager"
          className="absolute top-0 right-0 z-2 hidden h-full w-full lg:block"
          alt=""
        />
        <Image
          src="/assets/images/referral/hero/mobile-visual.png"
          width={312}
          height={450}
          loading="eager"
          className="absolute top-0 right-0 z-2 h-full w-full lg:hidden"
          alt=""
        />
        {/* ---texts------ */}
        <div className="relative z-3 flex flex-col items-center">
          <div className="hidden text-center text-[36px] font-bold text-white lg:block">
            دوستانتان را به{" "}
            <span className="bg-linear-to-r from-amber-500 to-amber-200 bg-clip-text text-transparent">
              نارگلد
            </span>{" "}
            دعوت کنید
          </div>

          <div className="text-center text-[36px] font-bold text-white lg:hidden">
            دوستانتان <br />
            را به{" "}
            <span className="bg-linear-to-r from-amber-500 to-amber-200 bg-clip-text text-transparent">
              نارگلد
            </span>{" "}
            دعوت کنید
          </div>

          <div className="mt-5 flex max-w-[270px] flex-col items-center gap-y-1 lg:mt-6 lg:max-w-full">
            <div className="text-center text-xs font-normal text-white lg:text-sm">
              نارگلد را به دوستان خود معرفی کنید و با هر دعوت موفق، پاداش دریافت کنید.
            </div>
            <div className="text-center text-xs font-normal text-white lg:text-sm">
              با افزایش دعوت‌های موفق، سطح خود را ارتقا دهید و از مزایای بیشتری بهره‌مند شوید
            </div>
          </div>

          <Button
            size="lg"
            className="mt-6 inline-flex h-9 bg-white text-black lg:mt-10 lg:h-[52px]"
            asChild
          >
            <SignupLink>دعوت از دوستان</SignupLink>
          </Button>

          <div className="mt-8 inline-block w-full lg:mt-14">
            <ReferralHeroRewardCards />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReferralHeroSection;
