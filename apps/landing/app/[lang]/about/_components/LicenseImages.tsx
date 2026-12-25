"use client";

import { Autoplay, EffectCards } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { ThemedImage } from "../../_components/themed-image";

import "swiper/css";
import "swiper/css/effect-cards";

const licenseImages = [
  "/assets/images/about/hero-about-license-main.webp",
  "/assets/images/about/hero-about-license-main-2.webp",
];

const LicenseImages = () => {
  return (
    <div className="w-full lg:w-[400px]">
      <Swiper
        modules={[EffectCards, Autoplay]}
        effect="cards"
        dir="rtl"
        rewind
        autoplay={{
          delay: 3000,
          disableOnInteraction: false,
        }}
        className="w-full max-w-[350px] lg:max-w-[400px]"
        cardsEffect={{
          perSlideOffset: 20,
          perSlideRotate: 3,
          slideShadows: false,
        }}
      >
        {licenseImages.map((src, index) => (
          <SwiperSlide
            key={src}
            className="overflow-hidden rounded-2xl bg-background opacity-30! transition-opacity duration-500 [&.swiper-slide-active]:opacity-100!"
          >
            <ThemedImage
              src={src}
              width={400}
              height={280}
              className="h-full w-full object-cover"
              alt={`license-${index + 1}`}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default LicenseImages;
