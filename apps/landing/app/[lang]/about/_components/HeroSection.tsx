import React from "react";
import Image from "next/image";

const AbotHeroSection = () => {
  return (
    <div className="w-full p-4 pt-16 lg:pt-20">
      <div className="relative mx-auto flex aspect-[1/1.38] w-full max-w-[1440px] items-center justify-center overflow-hidden rounded-2xl lg:aspect-[1/0.38] lg:pt-20">
        {/* <Image
          src="/assets/images/about/dark/home-about-image-1-low.webp"
          alt="about-hero-backgroun"
          fill
          priority
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, min(1440px, 100vw)"
          style={{ objectFit: "cover" }}
        /> */}

        <div className="absolute z-1 h-[576px] w-full overflow-hidden rounded-lg bg-linear-[44.24deg] from-[#16181B] from-0% to-[#1C1E21] to-[109.69%]">
          <Image
            src="/assets/images/about/dark/home-about-hero-2.png"
            alt=""
            className="absolute h-full w-full object-cover"
            width={1440}
            height={576}
          />
          <Image
            src="/assets/images/about/dark/home-about-hero-1.png"
            alt=""
            className="absolute h-full w-full object-cover"
            width={1440}
            height={576}
          />
        </div>

        <div className="relative z-5 flex -translate-y-10 flex-col items-center justify-center">
          <h1 className="text-center text-[28px] font-bold text-white lg:text-3xl">
            <span className="bg-linear-to-l from-amber-500 to-brand bg-clip-text text-4xl text-transparent lg:text-5xl">
              نارگلد؛
            </span>
            <br />
            <span className="mt-1.5 block"> طلا، نزدیک‌تر از همیشه</span>
          </h1>
          <p className="mt-6 max-w-[270px] text-center text-xs font-medium text-white lg:max-w-[630px] lg:text-sm">
            طلا همیشه ارزشمند بوده است؛ ما فقط مسیر دسترسی به آن را ساده‌تر کرده‌ایم.{" "}
            <br className="hidden lg:block" />
            اینجا می‌توانید طلا و نقره بخرید، دارایی خود را مدیریت کنید و هر زمان بخواهید آن را به
            شمش فیزیکی تبدیل کنید. ساده برای شروع. مطمئن برای ماندن.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AbotHeroSection;
