"use client";

import { useCallback, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Swiper as SwiperType } from "swiper";
import { Autoplay, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { cn } from "@/lib/utils";

import "swiper/css";

import type { UIElementOutputDTOV1 } from "@nargold/data";
import { Skeleton } from "@nargold/uikit";
import { useIsMobile } from "@nargold/uikit/hooks/use-mobile";

import { useUiElementsQuery } from "@/lib/api/ui-elements";

interface ReferralBannerProps {
  autoplayDelay?: number; // ms, set 0 or omit to disable autoplay
  className?: string;
}

/**
 * Slide indicators. Defined at module level, not inside `ReferralBanner` — a
 * component declared during render is a new type on every render, so React
 * unmounts and remounts the dots (losing their transition) each slide change.
 */
const Dots = ({
  variant,
  activeIndex,
  goTo,
  slides,
}: {
  variant: "desktop" | "mobile";
  activeIndex: number;
  goTo: (index: number) => void;
  slides: UIElementOutputDTOV1[];
}) => (
  <div
    role="tablist"
    aria-label="اسلایدهای بنر"
    className={cn(
      "flex items-center gap-1.5",
      variant === "desktop"
        ? "absolute bottom-4 left-1/2 z-10 hidden -translate-x-1/2 opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus-within:opacity-100 md:flex"
        : "mt-3 flex justify-center md:hidden",
    )}
  >
    {slides.map((slide, index) => {
      const isActive = index === activeIndex;
      return (
        <button
          key={slide.ui_element_uuid}
          type="button"
          role="tab"
          aria-selected={isActive}
          aria-label={`اسلاید ${index + 1}`}
          onClick={() => goTo(index)}
          className={cn(
            "h-1.5 rounded-full transition-all duration-300",
            dotClass(variant === "desktop", isActive),
          )}
        />
      );
    })}
  </div>
);

export function ReferralBanner({ autoplayDelay = 5000, className }: ReferralBannerProps) {
  const isMobile = useIsMobile();
  const swiperRef = useRef<SwiperType | null>(null);
  // State (not refs) so Swiper re-reads the arrows once they are in the DOM.
  const [prevEl, setPrevEl] = useState<HTMLButtonElement | null>(null);
  const [nextEl, setNextEl] = useState<HTMLButtonElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { query } = useUiElementsQuery("REFERRAL");

  const slides = isMobile
    ? (query.data?.data.items.filter((item) => item.device_type === "MOBILE") ?? [])
    : (query.data?.data.items.filter((item) => item.device_type === "DESKTOP") ?? []);

  const goTo = useCallback((index: number) => {
    swiperRef.current?.slideToLoop(index);
  }, []);

  if (slides.length === 0 || query.isLoading) {
    return <Skeleton className="h-full w-full rounded-xl" />;
  }

  return (
    <div className={cn("h-full w-full", className)}>
      <div className="group relative h-full w-full overflow-hidden rounded-xl">
        <Swiper
          modules={[Navigation, ...(autoplayDelay !== 0 ? [Autoplay] : [])]}
          dir="rtl"
          loop
          slidesPerView={1}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
          navigation={{ prevEl, nextEl }}
          autoplay={
            autoplayDelay !== 0 ? { delay: autoplayDelay, disableOnInteraction: false } : false
          }
          className="h-full w-full"
        >
          {slides.map((slide) => {
            const content = (
              <div className="relative h-full w-full">
                {/* <Image
                  src={slide.imageSrc}
                  alt={slide.imageAlt}
                  fill
                  priority
                  className="object-cover"
                /> */}
                {/* eslint-disable-next-line @next/next/no-img-element -- API-supplied banner of unknown size, shown at its natural aspect ratio */}
                <img src={slide.file_url ?? ""} className="h-full w-full object-cover" alt="" />
              </div>
            );

            return (
              <SwiperSlide key={slide.ui_element_uuid}>
                {slide.link ? (
                  <a href={slide.link} className="block h-full w-full">
                    {content}
                  </a>
                ) : (
                  content
                )}
              </SwiperSlide>
            );
          })}
        </Swiper>

        {/* Desktop dots — overlaid inside the banner, shown on hover */}
        <Dots variant="desktop" activeIndex={activeIndex} goTo={goTo} slides={slides} />

        {/* Arrows — desktop only, shown on hover */}
        <button
          ref={setPrevEl}
          type="button"
          aria-label="اسلاید قبلی"
          className="absolute top-1/2 right-3 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/70 text-foreground opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 hover:bg-background focus-visible:opacity-100 md:flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <button
          ref={setNextEl}
          type="button"
          aria-label="اسلاید بعدی"
          className="absolute top-1/2 left-3 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/70 text-foreground opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 hover:bg-background focus-visible:opacity-100 md:flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile dots — below the banner, always visible */}
      <Dots variant="mobile" activeIndex={activeIndex} goTo={goTo} slides={slides} />
    </div>
  );
}

function dotClass(isDesktop: boolean, isActive: boolean): string {
  if (isDesktop) {
    return isActive ? "w-6 bg-background" : "w-1.5 bg-background/50 hover:bg-background/70";
  }
  return isActive ? "w-6 bg-foreground" : "w-1.5 bg-foreground/30 hover:bg-foreground/50";
}
