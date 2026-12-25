import type { ComponentType, SVGProps } from "react";
import { MessageCircleQuestion, Minus, Plus } from "lucide-react";

import type { CurrencyType } from "@nargold/data";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@nargold/uikit";

import {
  CircleChartIcon,
  TargetIcon,
  TransactionsUpCircleIcon,
  UpChartCircleAlertIcon,
} from "../trade-icons";
import { currencyLabel } from "../trade-math";
import LimitMarketWidgets from "./LimitMarketWidgets";

/** Desktop heading and market widgets beside the limit form. */
export function LimitIntro({ baseCurrency }: { baseCurrency: CurrencyType }) {
  const asset = currencyLabel(baseCurrency, "طلا");
  return (
    <div className="hidden min-w-0 flex-1 flex-col gap-6 pt-2 lg:flex">
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl leading-8 font-bold tracking-[-0.6px] text-foreground">
          خرید و فروش {asset} با قیمت مشخص
        </h1>
        <p className="text-sm leading-7 text-muted-foreground">
          سفارش با قیمت مشخص به شما امکان می‌دهد {asset} را دقیقاً در قیمت مدنظر خود خرید و فروش
          کنید. سفارش شما با رسیدن بازار به قیمت تعیین‌شده، به‌صورت خودکار اجرا می‌شود.
        </p>
      </div>
      <LimitMarketWidgets baseCurrency={baseCurrency} />
    </div>
  );
}

/** Copy names the traded metal (طلا / نقره), never gold by default. */
const featuresFor = (
  asset: string,
): ReadonlyArray<{
  title: string;
  description: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  iconClassName: string;
}> => [
  {
    title: "کنترل کامل قیمت معامله",
    description: "معامله فقط در قیمتی که خودتان تعیین کرده‌اید انجام می‌شود و کنترل قیمت با شماست.",
    Icon: TargetIcon,
    iconClassName: "size-8",
  },
  {
    title: "اجرای خودکار سفارش",
    description:
      "با رسیدن بازار به قیمت هدف، سفارش شما بدون نیاز به پیگیری به‌صورت خودکار اجرا می‌شود.",
    Icon: CircleChartIcon,
    iconClassName: "size-7",
  },
  {
    title: "بدون نیاز به رصد مداوم بازار",
    description: "قیمت مدنظرتان را مشخص کنید؛ رصد بازار تا لحظه اجرای سفارش با نارگلد است.",
    Icon: TransactionsUpCircleIcon,
    iconClassName: "size-8",
  },
  {
    title: "هشدار قیمتی",
    description: `وقتی ${asset} به قیمت دلخواه رسید، با اعلان یا پیامک مطلع می‌شوید و دیگر نیازی به رصد بازار نیست.`,
    Icon: UpChartCircleAlertIcon,
    iconClassName: "size-8",
  },
];

const faqFor = (asset: string): ReadonlyArray<{ question: string; answer: string }> => [
  {
    question: "معامله با قیمت مشخص چیست؟",
    answer:
      "در این روش به‌جای معامله با قیمت لحظه‌ای، قیمت دلخواه خود را تعیین می‌کنید. سفارش شما ثبت می‌شود و هر زمان قیمت بازار به آن برسد، به‌صورت خودکار انجام می‌شود.",
  },
  {
    question: "چه فرقی با معامله آسان دارد؟",
    answer:
      "در معامله آسان و فوری، خرید یا فروش همان لحظه و با قیمت فعلی بازار انجام می‌شود. در معامله با قیمت مشخص، معامله فقط در قیمتی که خودتان تعیین کرده‌اید انجام می‌شود.",
  },
  {
    question: "قیمت هدف را چطور تعیین کنم؟",
    answer:
      "قیمت را مستقیم وارد کنید یا یکی از گزینه‌های درصدی زیر آن را بزنید. قیمت باید در محدوده مجاز بازار باشد؛ اگر خارج از آن باشد، حداقل یا حداکثر مجاز زیر فیلد نمایش داده می‌شود.",
  },
  {
    question: "بعد از ثبت سفارش، موجودی من چه می‌شود؟",
    answer: `مبلغ سفارش خرید یا مقدار ${asset} سفارش فروش تا زمان اجرا، لغو یا پایان اعتبار سفارش بلوکه می‌شود. با لغو یا پایان اعتبار سفارش، این مقدار دوباره در دسترس شما قرار می‌گیرد.`,
  },
  {
    question: "سفارش من دقیقاً چه زمانی انجام می‌شود؟",
    answer:
      "به محض اینکه قیمت بازار به قیمت تعیین‌شده شما برسد، سفارش اجرا می‌شود. اگر تا پایان مدت اعتبار سفارش این اتفاق نیفتد، سفارش منقضی و دارایی بلوکه‌شده آزاد می‌شود.",
  },
];

/** Desktop feature cards and FAQ under the limit form. */
export default function LimitInfo({ baseCurrency }: { baseCurrency: string }) {
  const asset = currencyLabel(baseCurrency, "طلا");
  const features = featuresFor(asset);
  const faq = faqFor(asset);
  return (
    <div className="hidden w-full flex-col lg:flex">
      <div className="mt-12 grid w-full grid-cols-4 gap-6">
        {features.map(({ title, description, Icon, iconClassName }) => (
          <div
            key={title}
            className="flex flex-col gap-4 rounded-xl border border-muted bg-zinc-100/40 p-5 backdrop-blur-[4px] dark:bg-zinc-800/40"
          >
            <div className="flex size-fit items-center justify-center rounded-full border border-border p-1 text-primary">
              <Icon className={iconClassName} />
            </div>
            <div className="flex flex-col gap-2 text-primary">
              <div className="text-base leading-6 font-bold tracking-[-0.6px]">{title}</div>
              <p className="text-sm leading-6 opacity-60">{description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-[72px] flex w-full flex-col items-center gap-12 pb-16">
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-2.5 text-sm leading-6 text-brand">
            <MessageCircleQuestion className="size-6" />
            سوالات متداول
          </div>
          <h2 className="flex items-center gap-1 text-2xl leading-8 font-bold tracking-[-0.6px] text-foreground">
            پرسش و پاسخ‌های متداول
            <span className="bg-gradient-to-br from-amber-200 to-amber-500 bg-clip-text text-transparent">
              نارگلد
            </span>
          </h2>
        </div>
        <Accordion type="single" collapsible dir="rtl" className="w-full border-t border-border">
          {faq.map(({ question, answer }) => (
            <AccordionItem key={question} value={question} className="border-border">
              <AccordionTrigger className="group p-4 text-right text-base leading-6 font-medium text-foreground hover:no-underline [&>svg]:hidden">
                {question}
                <span className="shrink-0 text-foreground">
                  <Plus className="size-6 group-data-[state=open]:hidden" />
                  <Minus className="hidden size-6 group-data-[state=open]:block" />
                </span>
              </AccordionTrigger>
              <AccordionContent className="px-4 text-sm leading-5 text-muted-foreground">
                {answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
