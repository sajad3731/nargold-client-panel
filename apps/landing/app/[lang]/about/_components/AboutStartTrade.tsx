import { ChevronLeft } from "lucide-react";

import { Button } from "@nargold/uikit";

const AboutStartTrade = () => {
  return (
    <div className="flex w-full items-center justify-center bg-brand py-10 lg:py-8">
      <div className="mx-auto flex w-full flex-col items-center justify-between gap-y-4 px-4 lg:max-w-[1072px] lg:flex-row lg:px-[90px]">
        <div>
          <h2 className="hidden text-xl font-bold text-[#09090B] lg:inline-block">
            هر گرم، یک قدم به آینده
          </h2>
          <p className="mt-2 hidden max-w-[560px] text-sm font-normal text-[#09090B] lg:block">
            چه اولین خرید شما باشد و چه بخشی از یک سرمایه‌گذاری بزرگ، نارگلد همراه شماست تا مسیر حفظ
            و رشد ارزش دارایی‌هایتان را ساده‌تر، شفاف‌تر و مطمئن‌تر کند.
          </p>
          <p className="block text-center text-xl font-bold text-[#09090B] lg:hidden">
            یه پس انداز شیرین! <br />
            خرید و فروش آنلاین طلای آب شده
          </p>
        </div>
        <Button
          variant="secondary"
          size="lg"
          className="w-full bg-[#27272A] text-white hover:bg-[#141416] lg:w-auto"
        >
          شروع معامله! <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default AboutStartTrade;
