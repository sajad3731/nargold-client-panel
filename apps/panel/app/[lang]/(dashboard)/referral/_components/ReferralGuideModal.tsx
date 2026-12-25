import { X } from "lucide-react";

import { DrawerOrModal } from "@/components/drawer-or-modal";

const steps = [
  "۱. دریافت لینک دعوت: لینک یا کد دعوت اختصاصی خود را از همین صفحه دریافت کنید.",
  "۲. دعوت از دوستان: لینک دعوت را از طریق پیام‌رسان‌ها، شبکه‌های اجتماعی یا هر روش دیگری با دوستانتان به اشتراک بگذارید.",
  "۳. ثبت‌نام و احراز هویت: دوستان شما با استفاده از لینک دعوت، در نارگلد ثبت‌نام کرده و حساب خود را تکمیل می‌کنند.",
  "۴. شروع معاملات: پس از انجام معاملات توسط دوستان دعوت‌شده، پاداش شما بر اساس قوانین برنامه ریفرال محاسبه می‌شود.",
  "۵. دریافت درآمد: سهم شما از کارمزد معاملات به‌صورت خودکار به حساب کاربری‌تان اضافه می‌شود و می‌توانید آن را مشاهده یا استفاده کنید.",
];

const advantages = [
  "درآمد دائمی از معاملات دوستان دعوت‌شده بدون محدودیت در تعداد دعوت؛ هرچه افراد بیشتری دعوت کنید، درآمد بیشتری خواهید داشت",
  "بدون نیاز به سرمایه‌گذاری؛ تنها با معرفی نارگلد درآمد کسب کنید.",
  "پرداخت خودکار پاداش‌ها بدون نیاز به درخواست یا پیگیری.",
  "گزارش شفاف درآمدها و مشاهده عملکرد دعوت‌ها در پنل کاربری.",
  "اشتراک‌گذاری آسان لینک دعوت در تمامی شبکه‌های اجتماعی و پیام‌رسان‌ها.",
];

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

const ReferralGuideModal = ({ isOpen, onClose }: Props) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      dialogContentClassName="w-[680px]! max-w-[680px]"
      title={
        <div className="flex w-full justify-between p-4">
          <div className="text-xl font-bold text-primary">راهنمای کسب درآمد</div>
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
      <div className="w-full">
        <div className="text-base font-bold text-foreground">
          یک‌بار دعوت کنید، بارها درآمد بگیرید.
        </div>

        <div className="mt-2 text-xs font-normal text-foreground">
          با هر دوستی که از طریق لینک شما به نارگلد بپیوندد و معامله کند، سهمی از کارمزد معاملاتش به
          شما تعلق می‌گیرد.
        </div>

        <div className="mt-4 text-sm font-bold text-foreground">مراحل کسب درآمد</div>

        <div className="mt-3 flex w-full flex-col gap-y-2">
          {steps.map((item, index) => (
            <div key={index} className="text-xs font-normal text-foreground">
              {item}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2 text-sm font-bold text-foreground">مزایای برنامه دعوت از دوستان</div>

      <div className="mt-3 flex w-full flex-col gap-y-2">
        {advantages.map((item, index) => (
          <div key={index} className="text-xs font-normal text-foreground lg:max-w-[400px]">
            {item}
          </div>
        ))}
      </div>
    </DrawerOrModal>
  );
};

export default ReferralGuideModal;
