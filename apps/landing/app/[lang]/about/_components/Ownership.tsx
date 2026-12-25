import React from "react";

import { ThemedImage } from "../../_components/themed-image";

const Ownership = () => {
  return (
    <section className="w-full py-5 lg:py-[72px]">
      <div className="mx-auto flex w-full flex-col items-center gap-y-4 px-4 lg:max-w-[1072px] lg:flex-row lg:gap-x-6">
        <div className="relative box-border flex aspect-square h-[376px] flex-1 shrink-0 flex-col justify-end rounded-2xl bg-primary-foreground px-5 py-6 lg:h-fit lg:p-10">
          <h2 className="text-base font-bold text-foreground lg:text-2xl">
            مالکیت طلا، ساده‌تر از همیشه
          </h2>
          <p className="lg:tex-sm mt-3 text-xs font-medium text-muted-foreground">
            نارگلد بستری برای خرید، فروش و نگهداری طلا و نقره است؛ با تجربه‌ای شفاف، ساده و قابل
            اعتماد. همچنین در صورت تمایل، می‌توانید دارایی خود را به شکل شمش و با بسته‌بندی اختصاصی
            نارگلد تحویل بگیرید.
          </p>
          <div className="absolute top-0 right-0 h-[328px] w-full px-18 py-12 dark:hidden">
            <div className="h-full w-full rounded-lg border border-border bg-black/40" />
          </div>
          <ThemedImage
            src="/assets/images/about/home-about-ownership-2.webp"
            width={508}
            height={328}
            className="absolute top-0 right-0 z-2 h-auto w-full lg:w-[508px]"
            style={{ height: "auto" }}
            alt="home-about-ownership-image-1"
          />
        </div>
        <div className="relative box-border aspect-square h-[376px] flex-1 shrink-0 rounded-2xl bg-primary-foreground px-5 py-6 lg:h-fit lg:p-10">
          <h2 className="text-base font-bold text-foreground lg:text-2xl">
            دارایی شما، قابل تحویل در دنیای واقعی
          </h2>
          <p className="lg:tex-sm mt-3 text-xs font-medium text-muted-foreground">
            در نارگلد، دارایی شما فقط یک عدد روی صفحه نیست. در صورت تمایل، می‌توانید طلا و نقره خود
            را به شکل شمش و با بسته‌بندی اختصاصی نارگلد دریافت کنید؛ زیرا باور داریم مالکیت واقعی
            باید قابل لمس باشد.
          </p>
          <ThemedImage
            src="/assets/images/about/home-about-ownership-1.webp"
            width={420}
            height={384}
            className="absolute bottom-0 left-[10%] h-auto w-4/5 lg:left-auto lg:w-[420px]"
            style={{ height: "auto" }}
            alt="home-about-ownership-image-1"
          />
        </div>
      </div>
    </section>
  );
};

export default Ownership;
