"use client";

import { useMemo, useRef } from "react";
import type { Swiper as SwiperType } from "swiper";
import { Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/pagination";

import { ChevronLeft, ChevronRight } from "lucide-react";

import type { UIComponentType, UIElementOutputDTOV1 } from "@nargold/data";
import { Button } from "@nargold/uikit";

import { useUiElementsQuery } from "@/lib/api/ui-elements";

/**
 * Intrinsic aspect ratio of the desktop banner artwork (1024x296 @2x).
 * Declared on the <img> so the browser reserves the slide's height before the
 * bytes arrive — without it the carousel collapsed to zero and pushed the
 * referral/KYC row down on load. Mobile artwork has no fixed ratio, so it keeps
 * intrinsic sizing there.
 */
const DESKTOP_BANNER_WIDTH = 1024;
const DESKTOP_BANNER_HEIGHT = 296;

function BannerCarousel({ uiComponentType }: { uiComponentType: UIComponentType }) {
  const swiperRef = useRef<SwiperType | null>(null);
  const { query, deviceType } = useUiElementsQuery(uiComponentType);
  const bannerResponse = query.data;

  const banners = useMemo(() => {
    const items = bannerResponse?.data?.items ?? [];
    if (deviceType === "DESKTOP" && items.length > 2 && items.length < 6) {
      return [...items, items[0], items[1], items[2]];
    }
    return items;
  }, [bannerResponse, deviceType]);

  if (banners.length === 0) return null;

  const count = banners.length;

  // Derive Swiper config based on banner count
  const multiBannerConfig =
    count === 2
      ? {
          slidesPerView: deviceType === "MOBILE" ? 1 : (2 as const),
          centeredSlides: false,
          spaceBetween: 12,
        }
      : {
          // 3+ banners: peek mode
          slidesPerView: deviceType === "MOBILE" ? 1 : 2.2,
          centeredSlides: true,
          spaceBetween: 12,
        };
  const swiperConfig =
    count === 1
      ? {
          slidesPerView: 1 as const,
          centeredSlides: false,
          spaceBetween: 0,
        }
      : multiBannerConfig;

  const showPagination = deviceType === "MOBILE" && count > 1;

  return (
    <div className="relative mt-6 h-fit w-full">
      {/* overflow-hidden clips the peeking slides at the container edge */}
      <div className={count >= 3 ? "overflow-hidden" : undefined}>
        <Swiper
          modules={showPagination ? [Pagination] : []}
          pagination={showPagination ? { clickable: true } : undefined}
          slidesPerView={swiperConfig.slidesPerView}
          centeredSlides={swiperConfig.centeredSlides}
          spaceBetween={swiperConfig.spaceBetween}
          loop={count >= 3 && deviceType === "DESKTOP"} // loop so prev/next always exist
          dir="rtl"
          className="dashboard-banner-swiper"
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
        >
          {banners.map((banner, index) => (
            <SwiperSlide key={index}>
              <BannerCard
                banner={banner}
                deviceType={deviceType}
                // Only the slides that are actually on screen at first paint are
                // worth fetching eagerly; the rest are one swipe away at worst.
                eager={index < 2}
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
      {banners.length >= 3 && (
        <>
          <div className="absolute top-0 right-0 z-2 hidden h-full w-[100px] items-center bg-linear-to-r from-transparent to-primary-foreground pr-2 lg:flex">
            <Button
              onClick={() => swiperRef.current?.slideNext()}
              aria-label="Previous banner"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/50 text-foreground transition-colors hover:bg-muted"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="absolute top-0 left-0 z-2 hidden h-full w-[100px] items-center justify-end bg-linear-to-l from-transparent to-primary-foreground pl-2 lg:flex">
            <Button
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label="Next banner"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/50 text-foreground transition-colors hover:bg-muted"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default BannerCarousel;

function BannerCard({
  banner,
  deviceType,
  eager,
}: {
  banner: UIElementOutputDTOV1;
  deviceType: "MOBILE" | "DESKTOP";
  eager: boolean;
}) {
  if (!banner?.file_url) return null;

  const sized = deviceType === "DESKTOP";

  return (
    <a href={banner?.link ?? ""} className="w-full">
      {/* eslint-disable-next-line @next/next/no-img-element -- hand-tuned LCP element (explicit loading and fetchPriority) with an API-supplied URL */}
      <img
        src={banner.file_url}
        alt={banner.alt_text ?? ""}
        width={sized ? DESKTOP_BANNER_WIDTH : undefined}
        height={sized ? DESKTOP_BANNER_HEIGHT : undefined}
        loading={eager ? "eager" : "lazy"}
        // This is the dashboard's LCP element — tell the browser so it isn't
        // scheduled behind the RSC prefetches and third-party scripts that also
        // start right after hydration.
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
        className="h-auto w-full rounded-lg"
      />
    </a>
  );
}
