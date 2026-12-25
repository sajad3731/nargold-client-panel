import { X } from "lucide-react";

import { DrawerOrModal } from "@/components/drawer-or-modal";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

const ReferralRules = ({ isOpen, onClose }: Props) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      dialogContentClassName="w-[680px]! max-w-[680px]"
      title={
        <div className="flex w-full justify-between">
          <div className="text-xl font-bold text-primary">قوانین و مقررات</div>
          <button
            type="button"
            onClick={onClose}
            className="hidden h-6! w-6! items-center justify-center border-none! p-0! text-foreground transition-colors lg:flex"
            aria-label="بستن"
          >
            <X className="h-6! w-6!" />
          </button>
        </div>
      }
      showCloseButton={false}
    >
      <div className="w-full pt-2">
        <div className="text-base font-bold text-foreground">
          شرایط و قوانین استفاده از «دعوت از دوستان»
        </div>

        <div className="mt-2 text-xs font-normal text-foreground">
          استفاده از سرویس «پاداش دعوت از دوست» به منزله مطالعه و پذیرش کامل این شرایط و قوانین است.
          نارگلد در هر زمان این حق را دارد که قوانین، شرایط، میزان پاداش یا نحوه اجرای این سرویس را
          تغییر داده یا متوقف کند. تغییرات از زمان انتشار در همین صفحه لازم‌الاجرا خواهند بود. این
          ساختار با رویه رایج برنامه‌های معرفی کاربران در پلتفرم‌های مالی و معاملاتی همخوانی دارد.
        </div>

        <Content
          title="۱. شرایط شرکت در طرح"
          list={[
            "تنها کاربران دارای حساب کاربری فعال در نارگلد می‌توانند در این طرح شرکت کنند.",
            "هر کاربر یک یا چند لینک کد دعوت اختصاصی دریافت می‌کند.",
            " ارسال لینک دعوت برای دوستان از طریق هر بستر قانونی مجاز است.",
          ]}
        />

        <Content
          title="۲. شرایط دعوت موفق"
          subtitle="دعوت زمانی موفق محسوب می‌شود که:"
          list={[
            "کاربر جدید از طریق لینک یا کد دعوت ثبت‌نام کند.",
            "شرایط تعیین‌شده توسط نارگلد (مانند تکمیل احراز هویت، اولین خرید یا سایر شرایط اعلام‌شده) را انجام دهد.",
            " اطلاعات حساب کاربری وی معتبر و مورد تأیید باشد.",
          ]}
        />

        <Content
          title="۳. پرداخت پاداش"
          list={[
            "پس از احراز شرایط لازم، پاداش مطابق قوانین طرح به حساب کاربری دعوت‌کننده واریز می‌شود.",
            "نحوه، مبلغ یا درصد پاداش ممکن است در کمپین‌های مختلف متفاوت باشد.",
            " زمان واریز پاداش مطابق اطلاع‌رسانی نارگلد خواهد بود.",
          ]}
        />

        <Content
          title="۴. محدودیت‌ها"
          subtitle="موارد زیر مشمول دریافت پاداش نخواهند بود:"
          list={[
            "ثبت‌نام با اطلاعات یا هویت غیرواقعی.",
            " ایجاد چند حساب توسط یک شخص.",
            " استفاده از حساب‌های متعلق به خود یا افراد وابسته صرفاً با هدف دریافت پاداش.",
            "هرگونه فعالیت مشکوک، تقلب، سوءاستفاده از سیستم یا نقض قوانین نارگلد.",
            " استفاده از روش‌هایی که منجر به ثبت‌نام غیرواقعی یا ساختگی شوند.",
          ]}
        />
      </div>
    </DrawerOrModal>
  );
};

export default ReferralRules;

const Content = ({
  title,
  subtitle,
  list,
}: {
  title: string;
  subtitle?: string;
  list: string[];
}) => {
  return (
    <div className="mt-4 w-full">
      <div className="text-sm font-bold text-foreground">{title}</div>

      {subtitle && (
        <div className="mt-3 w-full text-xs font-normal text-foreground">{subtitle}</div>
      )}

      <div className="mt-2 flex w-full flex-col gap-y-1">
        {list.map((item) => (
          <div key={item} className="flex w-full items-start gap-x-2">
            <div className="h-1 w-1 translate-y-1.5 rounded-full bg-foreground" />
            <div className="text-xs font-normal text-foreground">{item}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
