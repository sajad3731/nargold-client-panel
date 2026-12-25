"use client";

import Image from "next/image";
import { ChevronLeft } from "lucide-react";

import { Button } from "@nargold/uikit";

import { LocaleLink } from "@/lib/components/locale-link";
import { useHeroHeaderVariant } from "@/lib/hooks/useHeroHeaderVariant";

import { HeroLightRays } from "./HeroLightRays";

const HeroSection = () => {
  const heroRef = useHeroHeaderVariant("white");

  return (
    <section ref={heroRef} className="relative w-full overflow-hidden bg-[#18181B] pt-16 lg:pt-20">
      <div className="relative mx-auto flex w-full flex-col items-center justify-between gap-x-4 px-6 lg:max-w-[1072px] lg:flex-row lg:px-4">
        <div className="relative z-12 mt-[43px] w-full lg:mt-0 lg:w-fit lg:py-4">
          <h1 className="text-center text-2xl font-bold text-[#FAFAFA] lg:text-start lg:text-3xl">
            <span className="bg-linear-to-l from-amber-500 to-brand bg-clip-text text-transparent">
              نارگلد؛
            </span>{" "}
            خرید و فروش
            <span className="mt-3 block lg:mt-4">طلا و نقره‌ی آب شده آنلاین</span>
          </h1>
          <p className="mt-6 hidden text-center text-sm font-medium text-[#FAFAFA] lg:block lg:max-w-[450px] lg:text-start">
            سرمایه‌گذاری آنلاین روی طلا و نقره <br />
            <span className="text-nowrap">
              {" "}
              خرید و فروش طلا و نقره در هر ساعت از شبانه‌روز، با امکان تحویل فیزیکی
            </span>
          </p>
          <p className="mx-auto mt-4 w-full max-w-[272px] text-center text-xs leading-6 font-medium text-[#FAFAFA] lg:hidden">
            خرید و فروش طلا و نقره در هر ساعت از شبانه‌روز، با امکان تحویل فیزیکی
          </p>
          <div className="mt-6 flex items-center justify-center gap-x-3 lg:mt-10 lg:justify-start">
            <Button
              type="button"
              className="h-9 w-[136px] bg-brand font-medium text-[#18181B] hover:bg-amber-400 lg:h-[52px] lg:w-auto"
              size="lg"
              onClick={() => {
                document.getElementById("about")?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }}
            >
              شرایط خرید طلا
              <ChevronLeft className="h-4 w-4 text-[#18181B]" />
            </Button>
            <LocaleLink path="markets/gold18">
              <Button
                variant="outline"
                className="hidden h-[52px] border-brand/30 bg-transparent text-brand hover:bg-brand/20 hover:text-brand! lg:inline-flex"
                size="lg"
              >
                قیمت طلا
                <ChevronLeft className="h-4 w-4 border-brand/30 bg-transparent text-brand" />
              </Button>
            </LocaleLink>
          </div>
        </div>
        {/* ------desktop-images-and-effetcts-------------------- */}
        <div className="absolute bottom-0 left-0 z-1 hidden h-[500px] w-[500px] rounded-full bg-[#EB8A03] blur-[500px] lg:block" />
        <Image
          src="/assets/images/home/hero/dark/home-hero-image-2.webp"
          width={1300}
          height={600}
          alt=""
          className="absolute bottom-0 -left-60 z-2 hidden h-[600px] w-[1300px] max-w-none object-contain lg:block"
          style={{ objectFit: "contain" }}
          sizes="1300px"
        />
        <div className="absolute bottom-[100px] left-[100px] z-3 hidden h-[370px] w-[420px] rounded-full bg-[#EB8A03] blur-[300px] lg:block" />
        {/* Intrinsic box reserves layout space; visual size matches prior design */}
        <Image
          src="/assets/images/home/hero/dark/home-hero-image-1-low-2.webp"
          width={950}
          height={1000}
          alt="hero-box-image"
          className="relative z-9 hidden h-auto w-auto translate-x-20 translate-y-10 lg:block"
          style={{ height: "auto", width: "auto" }}
          priority
          sizes="(max-width: 1024px) 0px, 950px"
        />
        {/* ------mobile-images-and-effetcts-------------------- */}
        <div className="absolute bottom-[150px] left-[-50px] z-1 h-[150px] w-[500px] rounded-full bg-[#EB8A03] blur-[500px] lg:hidden" />
        <Image
          src="/assets/images/home/hero/dark/home-hero-image-mobile-2.png"
          alt=""
          width={500}
          height={800}
          className="absolute bottom-0 left-0 z-2 w-full lg:hidden"
        />
        <div className="absolute bottom-[110px] left-2.5 z-3 h-[129px] w-[260px] rounded-full bg-[#EB8A03] blur-[200px] lg:hidden" />
        <Image
          src="/assets/images/home/hero/dark/home-hero-image-mobile-1-low.webp"
          width={500}
          height={300}
          alt="hero-box-mobile-image"
          className="relative z-10 mt-9 aspect-[1/0.82] w-full lg:hidden"
          style={{ height: "auto" }}
          priority
          sizes="(min-width: 1024px) 0px, 100vw"
        />
      </div>
      <div className="lg:bg-[linear-gradient(13deg,#19191B _28.25%,rgba(36,35,39,0.00)_82.3%)] absolute bottom-0 z-4 h-[349px] w-full bg-[linear-gradient(0deg,#19191B_25.22%,rgba(36,35,39,0.00)_94.42%)] lg:h-[248px]" />
      <HeroLightRays />
    </section>
  );
};

export default HeroSection;
