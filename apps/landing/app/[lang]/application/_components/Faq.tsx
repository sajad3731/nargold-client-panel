import { MessageCircleQuestion } from "lucide-react";

import type { Dictionary } from "@nargold/i18n";

import Faq from "../../_components/faq";

interface FaqProps {
  dictionary: Dictionary;
  //   lang: string;
}

const data = [
  {
    question: " آیا اپلیکیشن نارگلد رایگان است؟",
    answer:
      "بله، نصب و استفاده از تمام بخش‌های تحلیلی و مشاهده قیمت‌های لحظه‌ای در اپلیکیشن نارگلد کاملاً رایگان است.",
    id: "1",
  },
  {
    question: "آیا نسخه اپلیکیشن برای آیفون (iOS) موجود است؟",
    answer:
      "با توجه به محدودیت‌های اپل برای اپلیکیشن‌های ایرانی، ما نسخه PWA (وب‌اپلیکیشن پیش‌رونده) را بهینه‌سازی کرده‌ایم که تجربه‌ای کاملاً مشابه با اپلیکیشن بومی (Native) به شما می‌دهد و به راحتی روی آیفون نصب می‌شود.",
    id: "2",
  },
  {
    question: "امنیت تراکنش‌ها در اپلیکیشن چقدر است؟",
    answer:
      "اپلیکیشن نارگلد از همان پروتکل‌های امنیتی لایه انتقال (SSL/TLS) و احراز هویت دومرحله‌ای (2FA) استفاده می‌کند که وب‌سایت ما بهره می‌برد تا تراکنش‌های شما در بستری کاملاً امن انجام شود.",
    id: "3",
  },
  {
    question: "آیا برای استفاده از اپلیکیشن باید احراز هویت کنم؟",
    answer:
      "بله، برای رعایت قوانین مبارزه با پولشویی و اطمینان از سلامت معاملات، احراز هویت اولیه در اپلیکیشن الزامی است. این کار یک‌بار انجام شده و دسترسی شما را برای همیشه آزاد می‌کند.",
    id: "4",
  },
  {
    question: "آیا با اپلیکیشن هم می‌توانم طلای فیزیکی سفارش دهم؟",
    answer:
      "بله، تمام قابلیت‌های ثبت سفارش و درخواست تحویل فیزیکی (درب منزل) دقیقاً مشابه نسخه وب در اپلیکیشن پیاده‌سازی شده است.",
    id: "5",
  },
  {
    question: "در صورت تغییر قیمت‌ها، آیا اپلیکیشن نوتیفیکیشن می‌فرستد؟",
    answer: `بله، سیستم "هوشمندِ هشدارهای قیمتی" نارگلد به شما اجازه می‌دهد بازه‌های قیمتیِ مدنظرتان را تعیین کنید تا در صورت وقوع، بلافاصله از طریق نوتیفیکیشن باخبر شوید.`,
    id: "6",
  },
];

const ApplicationFaq = ({ dictionary }: FaqProps) => {
  return (
    <section className="w-full bg-primary-foreground py-[72px]">
      <div className="mx-auto flex w-full flex-col items-center px-4 lg:max-w-[1072px]">
        <div className="flex items-center gap-x-2">
          <MessageCircleQuestion className="h-5 w-5 text-brand lg:h-6 lg:w-6" />
          <span className="text-xs font-medium text-brand lg:text-sm">سوالات متداول</span>
        </div>
        <h2 className="mt-3 text-center text-xl font-bold text-foreground md:text-3xl lg:mt-6 lg:mb-12">
          پرسش و پاسخ‌های متداول درباره{" "}
          <span className="bg-linear-to-r from-amber-500 to-amber-200 bg-clip-text text-transparent">
            نارگلد؛
          </span>{" "}
        </h2>
        <Faq list={data} dictionary={dictionary} />
      </div>
    </section>
  );
};

export default ApplicationFaq;
