"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ShieldCheck } from "lucide-react";

import {
  Button,
  Carousel,
  CarouselContent,
  CarouselItem,
  cn,
  type CarouselApi,
} from "@nargold/uikit";

import { ThemedImage } from "../themed-image";

const ITEMS_PER_PAGE = 3;

const list = [
  {
    id: 1,
    image: "/assets/images/home/licenses/home-licenses-1.png",
    link: "#",
  },
  {
    id: 2,
    image: "/assets/images/home/licenses/home-licenses-2.png",
    link: "#",
  },
  {
    id: 3,
    image: "/assets/images/home/licenses/home-licenses-3.png",
    link: "#",
  },
];

const Licenses = () => {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(2); // current item index

  const pageCount = Math.ceil(list.length / ITEMS_PER_PAGE);
  const currentPage = Math.floor(current / ITEMS_PER_PAGE);

  React.useEffect(() => {
    if (!api) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial sync with the embla instance right after subscribing to it
    setCurrent(api.selectedScrollSnap() + 2);
    api.on("select", () => setCurrent(api.selectedScrollSnap() + 2));
  }, [api]);

  return (
    <section className="w-full px-4 py-12 lg:py-[90px]">
      <div className="mx-auto flex w-full flex-col items-center gap-x-5 gap-y-8 px-4 lg:max-w-[1072px] lg:flex-row lg:justify-between">
        <div>
          <div className="flex items-center gap-x-2">
            <ShieldCheck className="h-5 w-5 text-brand lg:h-6 lg:w-6" />
            <span className="text-xs font-medium text-brand lg:text-sm">مجوز‌های رسمی نار‌گلد</span>
          </div>
          <h2 className="mt-3 text-xl font-bold text-foreground lg:mt-6 lg:text-3xl">
            سرمایه گذاری امن با پشتوانه‌ قانونی
          </h2>
          <p className="mt-3 text-xs font-medium text-muted-foreground lg:mt-5 lg:max-w-[461px] lg:text-sm">
            نارگلد دارای مجوز رسمی از اتحادیه کسب‌وکارهای مجازی و دارای اینماد معتبر است. تمام
            فعالیت‌ها و معاملات آنلاین ما زیر نظر قوانین و مقررات کشور انجام می‌شود و امکان استعلام
            مجوزها از سایت نار‌گلد و درگاه ملی مجوزها فراهم است.
          </p>
          <Link href="#">
            <Button size="sm" variant="link" className="mt-3 px-0 lg:mt-5">
              مشاهده همه مجوزهای نارگلد <ChevronLeft className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        <div className="relative flex w-full items-center justify-center overflow-hidden rounded-[20px] bg-neutral-200 px-7 py-10 lg:h-[310px] lg:w-[507px] lg:rounded-3xl dark:bg-neutral-900">
          <ThemedImage
            src="/assets/images/home/licenses/home-licenses-bg-1.png"
            width={500}
            height={150}
            alt=""
            className="absolute bottom-0 left-0 z-1 h-auto w-full!"
          />
          <div className={`z-2 mx-auto w-full max-w-[500px] ${pageCount > 1 ? "pt-4" : ""}`}>
            <Carousel
              setApi={setApi}
              opts={{
                align: "start",
                dragFree: true,
                direction: "rtl", // remove if LTR
              }}
              className="w-full flex-1"
            >
              <CarouselContent className="-ml-3 h-full">
                {list.map((item) => (
                  <CarouselItem
                    key={item.id}
                    // show 3 at once; if fewer than 3 items, each takes full width
                    className={cn(
                      "cursor-grab pl-3 active:cursor-grabbing",
                      basisClass(list.length),
                    )}
                  >
                    <Link
                      href={item.link}
                      className="flex h-[97px] w-full items-center justify-center overflow-hidden rounded-2xl bg-white/90 p-4 md:h-[140px] lg:h-[170px]"
                    >
                      <Image
                        src={item.image}
                        className="w-full"
                        alt="license"
                        width={170}
                        height={72}
                      />
                    </Link>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
            {/* Page dots */}
            {pageCount > 1 && (
              <div className="mt-3 flex items-center justify-center gap-1.5">
                {Array.from({ length: pageCount }).map((_, page) => (
                  <button
                    type="button"
                    key={page}
                    onClick={() => api?.scrollTo(page * ITEMS_PER_PAGE)}
                    className={cn(
                      "rounded-full transition-all duration-200",
                      page === currentPage
                        ? "h-1.5 w-4 bg-neutral-700 dark:bg-neutral-200"
                        : "h-1.5 w-1.5 bg-neutral-400 dark:bg-neutral-600",
                    )}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Licenses;

/** Show 3 slides at once; with fewer items each one takes an equal share. */
function basisClass(count: number): string {
  if (count >= 3) return "basis-1/3";
  return count === 2 ? "basis-1/2" : "basis-full";
}
