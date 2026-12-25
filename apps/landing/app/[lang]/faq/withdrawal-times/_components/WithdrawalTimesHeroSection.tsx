import { ChevronLeft, ChevronRight, Landmark, Zap } from "lucide-react";

import type { Locale } from "@nargold/i18n";
import {
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Card,
  CardDescription,
  CardTitle,
  cn,
} from "@nargold/uikit";

import { LocaleLink } from "@/lib/components/locale-link";

import { CARD, CARD_HOVER, CONTAINER, ENTER, SECTION_X } from "./layout";
import NextCycleCard from "./NextCycleCard";

const methods = [
  {
    id: "saderat",
    icon: Zap,
    badge: { label: "آنی", variant: "success" as const },
    title: "حساب بانک صادرات",
    description:
      "انتقال درون‌بانکی است و منتظر سیکل نمی‌ماند؛ مبلغ بلافاصله پس از تأیید درخواست واریز می‌شود.",
  },
  {
    id: "paya",
    icon: Landmark,
    badge: { label: "پایا", variant: "warning" as const },
    title: "سایر بانک‌ها",
    description:
      "مبلغ در اولین سیکل پایا ارسال می‌شود و معمولاً ۳۰ تا ۴۵ دقیقه بعد از شروع سیکل در حساب دیده می‌شود.",
  },
];

interface WithdrawalTimesHeroSectionProps {
  lang: Locale;
}

const WithdrawalTimesHeroSection = ({ lang }: WithdrawalTimesHeroSectionProps) => {
  const isRtl = lang === "fa";

  return (
    <section className={cn("w-full pt-24 lg:pt-32", SECTION_X)}>
      <div className={CONTAINER}>
        <Breadcrumb className="flex justify-center">
          <BreadcrumbList className="gap-2 sm:gap-2">
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <LocaleLink className="text-xs font-medium text-foreground" path="">
                  نارگلد
                </LocaleLink>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              {isRtl ? (
                <ChevronLeft className="size-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="size-4 text-muted-foreground" />
              )}
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage className="text-xs font-medium text-muted-foreground">
                زمان واریز برداشت
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div
          className={cn(
            "mt-6 flex flex-col items-center gap-3 text-center lg:mt-8 lg:gap-4",
            ENTER,
          )}
        >
          <h1 className="text-[28px] leading-10 font-bold tracking-tight text-foreground md:text-[32px] md:leading-12 lg:text-[40px]">
            زمان واریز برداشت{" "}
            <span className="bg-linear-to-br from-brand from-15% to-amber-500 to-85% bg-clip-text text-transparent">
              تومانی
            </span>
          </h1>
          <p className="max-w-[560px] text-sm leading-6 font-medium text-muted-foreground md:text-base md:leading-7">
            برداشت به حساب بانک صادرات آنی است. برای بانک‌های دیگر، مبلغ از طریق پایا در اولین سیکل
            بعدی به حسابتان می‌نشیند.
          </p>
        </div>

        {/* Phone: stacked. Tablet: live card full width over two method cards. Desktop: 3 columns. */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:mt-10 md:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-6">
          <NextCycleCard
            className={cn("md:col-span-2 lg:col-span-1", ENTER, "[animation-delay:100ms]")}
          />
          {methods.map(({ id, icon: Icon, badge, title, description }, index) => (
            <Card
              key={id}
              className={cn(
                "flex items-start gap-4 md:flex-col",
                CARD,
                CARD_HOVER,
                ENTER,
                index === 0 ? "[animation-delay:200ms]" : "[animation-delay:300ms]",
              )}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand text-[#09090B] transition-transform duration-200 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:-rotate-6">
                <Icon className="size-5" />
              </span>
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base leading-6 font-bold tracking-normal text-foreground md:text-lg md:leading-7">
                    <h2>{title}</h2>
                  </CardTitle>
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                </div>
                <CardDescription className="text-sm leading-6 text-muted-foreground">
                  {description}
                </CardDescription>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WithdrawalTimesHeroSection;
