import React from "react";

import { ThemedImage } from "../../_components/themed-image";

const Description = () => {
  return (
    <div className="w-full py-12 lg:pt-[120px] lg:pb-[114px]">
      <div className="mx-auto flex w-full flex-col gap-y-6 px-4 lg:max-w-[1072px] lg:flex-row lg:items-end lg:justify-between lg:gap-x-10">
        <div className="relative">
          <h2 className="px-4 text-[28px] font-bold text-foreground lg:mx-0 lg:text-[40px]">
            آنچه باید
            <br />
            <span className="mt-1 inline-block bg-linear-to-l from-amber-500 to-brand bg-clip-text text-4xl text-nowrap text-transparent lg:text-5xl">
              درباره نارگلد بدانید
            </span>
          </h2>
          <ThemedImage
            src="/assets/images/about/home-about-quote.png"
            alt="quote"
            width={86}
            height={86}
            className="absolute -top-6 right-32 h-auto w-16 lg:-top-8 lg:right-40 lg:w-[86px]"
            style={{ height: "auto" }}
          />
        </div>
        <p className="w-full max-w-[630px] border-t border-border pt-6 text-sm font-normal text-muted-foreground lg:text-base dark:border-muted">
          ما معتقدیم کاربران باید بدانند با چه مجموعه‌ای در ارتباط هستند و دارایی خود را به چه بستری
          می‌سپارند. به همین دلیل اطلاعات هویتی و قانونی نارگلد به‌صورت شفاف و در دسترس ارائه شده
          است. نارگلد توسط شرکت نمونه با شناسه ملی 10000000000 و شماره ثبت 100000 اداره
          می‌شود. این مجموعه فعالیت خود را از سال ۱۴۰۵ آغاز کرده است. ما شفافیت، پاسخگویی و
          مسئولیت‌پذیری را تنها یک شعار نمی‌دانیم؛ بلکه آن را بخشی از تعهد خود در قبال اعتماد
          کاربران می‌دانیم.
        </p>
      </div>
    </div>
  );
};

export default Description;
