import React from "react";
import { ChevronLeft, ShieldCheck } from "lucide-react";

import { Button } from "@nargold/uikit";

import LicenseImages from "./LicenseImages";

const License = () => {
  return (
    <section className="w-full py-12 lg:py-[72px]">
      <div className="mx-auto flex w-full flex-col-reverse items-center justify-between gap-y-12 px-4 lg:max-w-[1072px] lg:flex-row lg:gap-x-10">
        <LicenseImages />
        <div className="w-full max-w-[500px]">
          <div className="flex items-center gap-x-2">
            <ShieldCheck className="h-5 w-5 text-brand lg:h-6 lg:w-6" />
            <span className="text-xs font-medium text-brand lg:text-sm">مجوزهای رسمی نارگلد</span>
          </div>
          <h2 className="mt-3 text-xl font-bold text-foreground lg:mt-6 lg:text-3xl">
            پشتوانه‌ای که می‌توانید بررسی کنید
          </h2>
          <p className="mt-3 text-xs leading-relaxed font-normal text-muted-foreground lg:mt-5 lg:text-sm">
            در نارگلد ترجیح می‌دهیم به جای درخواست اعتماد، دلایل اعتماد را در اختیار شما قرار دهیم.
            هر مجوز، گواهی یا مستند قانونی منتشرشده در این بخش، بخشی از تعهد ما به شفافیت و پاسخگویی
            است. کاربران می‌توانند تمامی اطلاعات را بررسی کرده و با اطمینان بیشتری از خدمات نارگلد
            استفاده کنند.
          </p>
          <Button variant="link" className="mt-2 px-0 lg:mt-6">
            مشاهده همه مجوزهای نارگلد <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default License;
