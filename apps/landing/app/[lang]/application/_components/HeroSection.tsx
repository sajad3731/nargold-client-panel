"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { Locale } from "@nargold/i18n";
import {
  AndroidFilledIcon,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  CafeBazarFilledIcon,
  MyketFilledIcon,
  PWAFilledIcon,
} from "@nargold/uikit";

import { LocaleLink } from "@/lib/components/locale-link";
import { useHeroHeaderVariant } from "@/lib/hooks/useHeroHeaderVariant";

import { HeroLightRays } from "../../_components/home-page/HeroLightRays";
import AppLinkQrcode from "./AppLinkQrcode";

type Props = {
  lang: Locale;
};

const linnkList = [
  {
    id: "1",
    title: "دریافت از بازار",
    icon: <CafeBazarFilledIcon className="h-6 w-6 text-white" />,
    link: "#",
  },
  {
    id: "2",
    title: "دریافت از مایکت",
    icon: <MyketFilledIcon className="h-6 w-6 text-white" />,
    link: "#",
  },
  {
    id: "3",
    title: "دانلود مستقیم",
    icon: <AndroidFilledIcon className="h-6 w-6 text-white" />,
    link: "#",
  },
  {
    id: "4",
    title: "ورود به وب اپلیکیشن",
    icon: <PWAFilledIcon className="h-6 w-6 text-white" />,
    link: "#",
  },
];

const ApplicationHeroSection = ({ lang }: Props) => {
  const heroRef = useHeroHeaderVariant("white");
  const isRtl = lang === "fa";

  return (
    <section
      ref={heroRef}
      className="relative w-full overflow-hidden bg-zinc-900 pt-16 lg:pt-[260px]"
    >
      <div className="relative mx-auto flex w-full flex-col justify-between px-7 pt-4 lg:max-w-[1072px] lg:flex-row lg:px-4 lg:pt-0">
        <div className="relative z-20 lg:z-10 lg:-translate-y-32 lg:pt-8">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <LocaleLink className="text-xs text-white" path="">
                    پلتفرم طلای آنلاین نارگلد
                  </LocaleLink>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>
                {isRtl ? (
                  <ChevronLeft className="mx-1 h-4 w-4 text-white" />
                ) : (
                  <ChevronRight className="mx-1 h-4 w-4 text-white" />
                )}
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage className="text-xs text-white">دانلود اپلیکیشن</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="mt-4 text-2xl font-bold text-[#FAFAFA] md:text-start md:text-3xl lg:mt-8">
            اپلیکیشن خرید و فروش <br className="lg:hidden" />
            طلا و نقره{" "}
            <span className="bg-linear-to-r from-amber-500 to-amber-200 bg-clip-text text-transparent">
              نارگلد؛
            </span>{" "}
          </h1>
          <p className="mt-4 hidden text-xs font-medium text-white lg:block lg:max-w-[488px] lg:text-sm">
            اپلیکیشن نارگلد، بستری برای خرید و فروش آنلاین و راحت طلای خام و بدون اجرت است. با بھره
            مندی از امکانات اپلیکیشن نارگلد، سرمایه شما همیشه در دسترس شما بوده و برای خرید طلای آب
            شده نیازی به مراجعه و حضور فیزیکی به بازار طلا نیست.
          </p>
          <p className="mt-4 text-xs font-medium text-white lg:hidden lg:max-w-[488px] lg:text-sm">
            خرید و فروش طلا و نقره در هر ساعت از شبانه‌روز، اپلیکیشن نارگلد، بستری برای خرید و فروش
            آنلاین و راحت طلای خام و بدون اجرت است.
          </p>
          <div className="mt-6 mb-6 flex w-full flex-wrap items-stretch gap-2 lg:mt-8 lg:max-w-[488px] lg:gap-3">
            {linnkList.map((item, index) => (
              <div key={item.id} className="group relative w-[calc(50%-4px)] lg:w-[calc(50%-6px)]">
                <a
                  href={item.link}
                  className="flex w-full flex-col items-center gap-y-3 rounded-lg bg-black/60 p-4 lg:flex-row-reverse lg:justify-between lg:p-5"
                >
                  {item.icon}
                  <div className="text-center text-sm font-medium text-white">{item.title}</div>
                </a>
                <div
                  className={`absolute left-0 flex h-[132px] w-[132px] items-center justify-center ${index < 2 ? "top-[-140px]" : "-bottom-[140px]"} hidden rounded-lg bg-black/80 p-4 lg:group-hover:block`}
                >
                  <AppLinkQrcode value="https://nargold-landing-demo.sajad-mahdian.workers.dev/" size={100} />
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* -----desktop-image-and-lights---------------------------------- */}
        <div className="absolute bottom-[-100px] left-0 z-1 hidden h-[500px] w-[500px] rounded-full bg-[#EB8A03] blur-[500px] lg:block" />
        <Image
          src="/assets/images/application/dark/application-hero-image-2.webp"
          alt="application-hero-image"
          width={1000}
          height={500}
          className="absolute -bottom-16 left-[-270px] z-2 hidden w-[1000px] lg:block"
        />
        <div className="absolute bottom-[100px] left-[100px] z-3 hidden h-[370px] w-[420px] rounded-full bg-[#EB8A03] blur-[300px] lg:block" />
        <div className="absolute bottom-20 left-[-70px] z-5 hidden h-[300px] w-[600px] -rotate-45 rounded-full bg-[#FFF47D33] blur-[50px] lg:block" />
        <div className="absolute -bottom-28 left-[-150px] z-6 hidden h-[300px] w-[600px] -rotate-45 rounded-full bg-[#FDDF0026] blur-[60px] lg:block" />
        <Image
          src="/assets/images/application/dark/application-hero-image-1.webp"
          alt="application-hero-image"
          width={348}
          height={712}
          className="absolute -bottom-24 left-4 z-10 hidden w-[348px] lg:block"
        />
        {/* -----mobile-image-and-lights---------------------------------- */}
        <div className="absolute bottom-[150px] left-[-50px] z-1 h-[150px] w-[500px] rounded-full bg-[#EB8A03] blur-[500px] lg:hidden" />
        <Image
          src="/assets/images/application/dark/application-hero-image-mobile-2.png"
          alt="application-hero-image"
          width={500}
          height={800}
          className="absolute bottom-0 left-0 z-2 w-full lg:hidden"
          priority
        />
        <div className="absolute bottom-[110px] left-2.5 z-3 h-[129px] w-[260px] rounded-full bg-[#EB8A03] blur-[200px] lg:hidden" />
        <Image
          src="/assets/images/application/dark/application-hero-image-mobile-1.webp"
          alt="application-hero-image-mobile"
          width={191}
          height={300}
          className="z-10 mx-auto mt-1 w-[200px] lg:hidden"
          priority
        />
      </div>
      <div className="lg:bg-[linear-gradient(13deg,#19191B _28.25%,rgba(36,35,39,0.00)_82.3%)] absolute bottom-0 z-4 h-[349px] w-full bg-[linear-gradient(0deg,#19191B_25.22%,rgba(36,35,39,0.00)_94.42%)] lg:h-[248px]" />
      <HeroLightRays />
      <Image
        src="/assets/images/application/dark/application-hero-image-mobile-3.webp"
        alt="application-hero-image-light-ray"
        width={300}
        height={400}
        className="pointer-events-none absolute right-0 bottom-0 z-11 w-full lg:hidden"
        priority
      />
    </section>
  );
};

export default ApplicationHeroSection;
