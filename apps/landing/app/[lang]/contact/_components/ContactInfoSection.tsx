"use client";

import type { ReactNode } from "react";

import { useContentGetSiteContent } from "@nargold/data";
import { MapLocationOutlineIcon, MentionOutlineIcon, TelephoneOutlineIcon } from "@nargold/uikit";

import { BRANCH_ADDRESS, NESHAN_BRANCH_MAP_URL } from "./constants";

const stripHtml = (html: string | undefined) => html?.replace(/<[^>]+>/g, "").trim() ?? "";

type InfoCardProps = {
  icon: ReactNode;
  value: string;
  label: string;
  href?: string;
};

const InfoCard = ({ icon, value, label, href }: InfoCardProps) => {
  const valueNode = (
    <span dir="ltr" className="text-base leading-6 font-bold text-foreground">
      {value}
    </span>
  );

  return (
    <div className="flex w-full items-center gap-4 rounded-xl border border-border bg-zinc-50 p-4 lg:p-5 dark:bg-zinc-800">
      <span className="shrink-0 text-foreground">{icon}</span>
      <div className="flex min-w-0 flex-col items-start gap-2">
        {href && value ? (
          <a href={href} className="transition-opacity hover:opacity-80">
            {valueNode}
          </a>
        ) : (
          valueNode
        )}
        <span className="text-sm leading-5 font-medium text-muted-foreground">{label}</span>
      </div>
    </div>
  );
};

const ContactInfoSection = () => {
  const { data: phoneContent } = useContentGetSiteContent("phonenumber");
  const { data: emailContent } = useContentGetSiteContent("email");

  const phone = stripHtml(phoneContent?.data.body_html);
  const email = stripHtml(emailContent?.data.body_html);

  return (
    <section className="w-full bg-zinc-100 px-4 py-12 lg:py-16 dark:bg-zinc-900">
      <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6 lg:flex-row lg:items-end lg:gap-12">
        <div className="flex flex-1 flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h2 className="text-2xl leading-8 font-bold tracking-tight text-foreground lg:text-3xl lg:leading-10">
              با{" "}
              <span className="bg-linear-to-br from-brand from-15% to-amber-500 to-85% bg-clip-text text-transparent">
                نارگلد
              </span>{" "}
              در ارتباط باشید
            </h2>
            <p className="text-sm leading-6 text-muted-foreground lg:font-medium">
              در نارگلد معتقدیم اعتماد وقتی معنا پیدا می‌کند که در هر لحظه همراه شما باشیم. به همین
              دلیل، تیم پشتیبانی نارگلد به‌صورت ۲۴ ساعته و در ۷ روز هفته آماده پاسخگویی به سوالات،
              ابهامات و درخواست‌های شماست.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <InfoCard
              icon={<TelephoneOutlineIcon className="size-8" />}
              value={phone}
              label="پشتیبانی ۲۴ ساعته در طول هفته"
              href={phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined}
            />
            <InfoCard
              icon={<MentionOutlineIcon className="size-8" />}
              value={email}
              label="پست الکترونیکی"
              href={email ? `mailto:${email}` : undefined}
            />
          </div>
        </div>

        <div className="relative h-[360px] w-full shrink-0 overflow-hidden rounded-2xl border border-border lg:w-[512px]">
          <iframe
            title="موقعیت شعبه حضوری نارگلد روی نقشه"
            src={NESHAN_BRANCH_MAP_URL}
            className="absolute inset-0 size-full border-0"
            allowFullScreen
            loading="lazy"
          />
          <div className="absolute inset-x-6 bottom-6 flex items-center gap-4 rounded-xl border border-border bg-zinc-50/90 p-4 backdrop-blur-[3px] lg:p-5 dark:bg-zinc-800/90">
            <MapLocationOutlineIcon className="size-8 shrink-0 text-foreground" />
            <div className="flex min-w-0 flex-col gap-2">
              <span className="text-base leading-6 font-bold text-foreground">آدرس شعبه حضوری</span>
              <span className="text-sm leading-5 font-medium text-muted-foreground">
                {BRANCH_ADDRESS}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactInfoSection;
