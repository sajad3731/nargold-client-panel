"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";

import { useLanguage } from "@nargold/i18n";
import {
  BookOutlineIcon,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  ChatFilledIcon,
  cn,
  MessageEditOutlineIcon,
  MessageInsightOutlineIcon,
  SmartPhoneOutlineIcon,
  TelegramOutlineIcon,
} from "@nargold/uikit";

import { LocaleLink } from "@/lib/components/locale-link";

import { openGoftino } from "../../_components/goftino";
import { CONTACT_FORM_ID } from "./constants";

// TODO: replace with the official Telegram channel URL once it is published.
const TELEGRAM_CHANNEL_URL = "#";
// TODO: point to the FAQ page once it exists (no FAQ route yet; footer FAQ link is null too).
const GUIDE_URL = "#";

const scrollToContactForm = () => {
  document.getElementById(CONTACT_FORM_ID)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

type ChannelCardProps = {
  title: string;
  description: ReactNode;
  icon: ReactNode;
  className?: string;
} & ({ href: string; onClick?: never } | { onClick: () => void; href?: never });

const ChannelCard = ({ title, description, icon, className, href, onClick }: ChannelCardProps) => {
  const { locale } = useLanguage();
  const Chevron = locale === "fa" ? ChevronLeft : ChevronRight;

  const content = (
    <>
      <span className="flex shrink-0 items-center rounded-lg bg-brand p-2 text-[#09090B]">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-2 text-start">
        <span className="flex w-full items-center gap-2.5">
          <span className="flex-1 text-lg leading-7 font-bold text-foreground">{title}</span>
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-brand/50 text-foreground transition-colors group-hover:border-brand">
            <Chevron className="size-4" />
          </span>
        </span>
        <span className="max-w-[230px] text-sm leading-6 text-foreground">{description}</span>
      </span>
    </>
  );

  const cardClassName = cn(
    "group flex w-full items-start gap-4 rounded-xl border border-muted bg-primary-foreground p-5 transition-colors hover:border-brand/50 focus-visible:border-brand focus-visible:outline-none",
    className,
  );

  if (href !== undefined) {
    const isExternal = /^https?:\/\//.test(href);
    return (
      <a
        href={href}
        {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
        className={cardClassName}
      >
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={cardClassName}>
      {content}
    </button>
  );
};

const ContactHeroSection = () => {
  const { locale } = useLanguage();
  const isRtl = locale === "fa";

  return (
    <section className="w-full px-4 pt-20 lg:pt-[120px]">
      <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6 pb-8 lg:gap-8">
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
                تماس با ما
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-col gap-6 lg:gap-10">
          <div className="flex flex-col items-center gap-3 text-center lg:gap-4">
            <h1 className="text-[28px] leading-12 font-bold tracking-tight text-foreground lg:text-[40px]">
              تماس با{" "}
              <span className="bg-linear-to-br from-brand from-15% to-amber-500 to-85% bg-clip-text text-transparent">
                نارگلد
              </span>
            </h1>
            <p className="text-sm leading-5 font-medium text-foreground lg:text-base lg:leading-6">
              ۷ روز هفته، از ساعت ۸ تا ۲۴، از طریق ایمیل و تماس تلفنی پاسخگوی شما هستیم.
            </p>
          </div>

          {/* Mobile stacks the cards in reading order; desktop places the app card in a tall third column. */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <ChannelCard
              className="order-2 lg:order-1"
              title="چت نارگلد"
              icon={<MessageInsightOutlineIcon className="size-5" />}
              description={
                <>
                  می‌توانید با انتخاب آیکون چت{" "}
                  <ChatFilledIcon className="inline size-5 align-text-bottom text-brand" /> در پایین
                  صفحه، با ما آنلاین صحبت کنید.
                </>
              }
              onClick={openGoftino}
            />
            <ChannelCard
              className="order-1 lg:order-2"
              title="فرم تماس با ما"
              icon={<MessageEditOutlineIcon className="size-5" />}
              description="با تکمیل این فرم، مسائل و مشکلات خود را با ما در میان بگذارید"
              onClick={scrollToContactForm}
            />

            <div className="order-5 flex flex-col justify-between gap-6 rounded-xl border border-muted bg-primary-foreground p-5 lg:order-3 lg:row-span-2">
              <div className="flex items-start gap-4">
                <span className="flex shrink-0 items-center rounded-lg bg-brand p-2 text-[#09090B]">
                  <SmartPhoneOutlineIcon className="size-5" />
                </span>
                <div className="flex flex-1 flex-col gap-2 text-foreground">
                  <h2 className="text-lg leading-7 font-bold">اپلیکیشن نارگلد</h2>
                  <p className="text-sm leading-6">
                    در قسمت «ارتباط با ما» یا «چت آنلاین» در اپلیکیشن نارگلد با ما ارتباط برقرار
                    کنید.
                  </p>
                </div>
              </div>
              <LocaleLink
                path="application"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary/10 p-4 text-xs leading-4 font-medium text-foreground transition-colors hover:bg-primary/15"
              >
                دانلود اپلیکیشن
                <Download className="size-5" />
              </LocaleLink>
            </div>

            <ChannelCard
              className="order-4"
              title="راهنمای نارگلد"
              icon={<BookOutlineIcon className="size-5" />}
              description="می توانید با جستجو پاسخ هر سوال و مشکلی که دارید در راهنما پیدا کنید."
              href={GUIDE_URL}
            />
            <ChannelCard
              className="order-3 lg:order-5"
              title="کانال اطلاع رسانی تلگرام"
              icon={<TelegramOutlineIcon className="size-5" />}
              description="برای دریافت آخرین اطلاعیه‌ها و اخبار کانال رسمی ما در تلگرام را دنبال کنید."
              href={TELEGRAM_CHANNEL_URL}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactHeroSection;
