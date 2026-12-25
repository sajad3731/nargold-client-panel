import React from "react";
import Image from "next/image";

import {
  AndroidFilledIcon,
  CafeBazarFilledIcon,
  MyketFilledIcon,
  PWAFilledIcon,
} from "@nargold/uikit";

import { ThemedImage } from "../themed-image";

const linkList = [
  {
    id: "1",
    title: "دریافت از بازار",
    icon: <CafeBazarFilledIcon className="h-5 w-5 text-foreground" />,
    link: "#",
  },
  {
    id: "2",
    title: "دریافت از مایکت",
    icon: <MyketFilledIcon className="h-5 w-5 text-foreground" />,
    link: "#",
  },
  {
    id: "3",
    title: "دانلود مستقیم",
    icon: <AndroidFilledIcon className="h-5 w-5 text-foreground" />,
    link: "#",
  },
  {
    id: "4",
    title: "ورود به وب اپلیکیشن",
    icon: <PWAFilledIcon className="h-5 w-5 text-foreground" />,
    link: "#",
  },
];

const Application = () => {
  return (
    <section className="w-full overflow-hidden bg-linear-to-b from-background to-neutral-200/25 pt-2 lg:pt-1 dark:to-muted/20">
      <div className="mx-auto flex w-full flex-col-reverse items-center justify-between gap-x-5 px-4 lg:max-w-[1072px] lg:flex-row lg:items-start">
        {/* <div className="w-[500px]"></div> */}
        <ThemedImage
          src="/assets/images/home/app/home-app-screen-image.webp"
          width={500}
          height={627}
          className="hidden h-auto w-[500px] translate-y-24 lg:block"
          style={{ height: "auto" }}
          alt="app-screen-image"
        />
        <ThemedImage
          src="/assets/images/home/app/home-app-screen-mobile-image.webp"
          width={288}
          height={468}
          className="h-auto w-full translate-y-24 lg:hidden"
          style={{ height: "auto" }}
          alt="app-screen-image"
        />
        <div className="flex w-full translate-y-10 flex-col items-center lg:block lg:w-[445px] lg:translate-0 lg:pt-40">
          <div className="flex h-[54px] w-[54px] items-center justify-center rounded-xl border border-amber-300 bg-[radial-gradient(56.41%_92.36%_at_50%_-32.64%,var(--color-yellow-100)_0%,var(--color-yellow-300)_100%)] lg:h-[72px] lg:w-[72px] lg:rounded-2xl">
            <Image
              src="/assets/images/light/nargold-logo.png"
              alt="nargold-logo"
              width={36}
              height={36}
              className="h-7 w-7 lg:h-9 lg:w-9"
            />
          </div>
          <h2 className="mt-8 text-center text-xl font-bold text-foreground lg:text-start lg:text-3xl">
            دانلود اپلیکیشن{" "}
            <span className="bg-linear-to-r from-amber-500 to-amber-200 bg-clip-text text-transparent">
              نارگلد
            </span>
          </h2>
          <p className="mt-3 text-center text-xs font-medium text-muted-foreground lg:mt-5 lg:text-start lg:text-sm">
            اپلیکیشن نارگلد را دانلود و راه‌اندازی کنید تا بتوانید به سادگی و با سرعت، فروش و خرید
            طلای آب‌شده را انجام دهید. نارگلد، یک پلتفرم و سامانه امن معاملاتی و خرید و فروش آنلاین
            طلای آب‌شده، همواره کنار شما و به راحتی قابل استفاده است.
          </p>
          <div className="mt-6 flex w-full flex-wrap items-stretch gap-2 lg:mt-10 lg:gap-4">
            {linkList.map((item) => (
              <a
                key={item.id}
                href={item.link}
                className="flex w-[calc(50%-4px)] flex-col items-center gap-y-3 rounded-lg bg-neutral-200 px-5 py-4 lg:w-[calc(50%-8px)] lg:flex-row-reverse lg:justify-between dark:bg-muted"
              >
                {item.icon}
                <div className="text-sm font-medium text-foreground">{item.title}</div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Application;
