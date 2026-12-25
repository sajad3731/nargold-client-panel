"use client";

import { Fragment } from "react";
import { Mail, MapPin, MonitorCheck, PhoneCall, Smartphone } from "lucide-react";

import { useContentGetSiteContent } from "@nargold/data";
import { useLanguage, type Dictionary } from "@nargold/i18n";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AndroidFilledIcon,
  CafeBazarFilledIcon,
  GooglePlayFilledIcon,
  InstagramCustomIcon,
  LinkedinCustomIcon,
  PWAFilledIcon,
} from "@nargold/uikit";

import { LocaleLink } from "@/lib/components/locale-link";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

import { ThemedImage } from "./themed-image";

interface FooterProps {
  dictionary: Dictionary;
}

const mainInfo = [
  {
    id: "contact-address",
    value:
      "تهران، خیابان نمونه، پلاک ۱ (نشانی ساختگی برای نسخه نمایشی).",
    icon: <MapPin className="h-5! w-5! min-w-max text-muted-foreground" />,
  },
  {
    id: "contact-hours",
    value: "7 روز هفته به صورت 24 ساعته در دسترس هستیم.",
    icon: <MonitorCheck className="h-5! w-5! min-w-max text-muted-foreground" />,
  },
];

const socials = [
  // {
  //   id: "social-x",
  //   icon: <XCompanyCustomIcon className="w-5! h-5! text-muted-foreground" />,
  //   link: "",
  // },
  {
    id: "social-instagram",
    icon: <InstagramCustomIcon className="h-5! w-5! text-muted-foreground" />,
    link: "https://www.instagram.com/nargold_official/",
  },
  // {
  //   id: "social-telegram",
  //   icon: <TelegramCustomIcon className="w-5! h-5! text-muted-foreground" />,
  //   link: "",
  // },
  {
    id: "social-linkedin",
    icon: <LinkedinCustomIcon className="h-5! w-5! text-muted-foreground" />,
    link: "https://www.linkedin.com/company/nargold/",
  },
];

const markets = [
  { id: "market-gold18", code: "GOLD18", name: "قیمت طلا" },
  { id: "market-coin", code: null, name: "قیمت سکه" },
  { id: "market-silver999", code: "SILVER999", name: "قیمت نقره" },
  { id: "market-melted-gold", code: null, name: "خرید طلای آب شده" },
  { id: "market-melted-silver", code: null, name: "خرید نقره آب شده" },
];

const navList = [
  { id: "nav-faq", title: "سوالات متداول", link: null },
  { id: "nav-about", title: "درباره ما", link: "/about" },
  { id: "nav-contact", title: "تماس با ما", link: "/contact" },
  { id: "nav-withdrawal-times", title: "زمان واریز برداشت", link: "/faq/withdrawal-times" },
  { id: "nav-kyc", title: "احراز هویت", link: null },
  { id: "nav-fees", title: "کارمزد معاملات", link: null },
];

const academyList = [
  {
    id: "silver",
    title: "نقره",
    link: "https://nargold-landing-demo.sajad-mahdian.workers.dev/blog/silver",
  },
  {
    id: "academy-basics",
    title: "مبانی سرمایه گذاری",
    link: "https://nargold-landing-demo.sajad-mahdian.workers.dev/blog/investment-basics",
  },
  {
    id: "trading-psychology",
    title: "روان‌شناسی معامله‌گری",
    link: "https://nargold-landing-demo.sajad-mahdian.workers.dev/blog/trading-psychology",
  },
  {
    id: "academy-blog",
    title: "بلاگ پلتفرم نارگلد",
    link: "https://nargold-landing-demo.sajad-mahdian.workers.dev/blog",
  },
];

const links = [
  {
    id: "download-cafebazaar",
    title: "کافه بازار",
    icon: <CafeBazarFilledIcon className="h-5! text-muted-foreground" />,
    link: "#",
  },
  {
    id: "download-google-play",
    title: "Google Play",
    icon: <GooglePlayFilledIcon className="h-5! text-muted-foreground" />,
    link: "#",
  },
  {
    id: "download-direct",
    title: "لینک مستقیم",
    icon: <AndroidFilledIcon className="h-5! text-muted-foreground" />,
    link: "#",
  },
  {
    id: "download-pwa",
    title: "وب اپلیکیشن",
    icon: <PWAFilledIcon className="h-5! text-muted-foreground" />,
    link: "#",
  },
];

export const Footer = ({ dictionary }: FooterProps) => {
  const isMobile = useIsMobile();

  const { data: phoneContent } = useContentGetSiteContent("phonenumber");

  const { data: emailContent } = useContentGetSiteContent("email");

  return (
    <footer className="w-full bg-background px-4 py-20 lg:py-[95px]">
      {isMobile ? (
        <div className="w-full lg:hidden">
          <MobileFooter
            dictionary={dictionary}
            phoneContent={phoneContent?.data.body_html.replace(/<[^>]+>/g, "").trim() ?? ""}
            emailContent={emailContent?.data.body_html.replace(/<[^>]+>/g, "").trim() ?? ""}
          />
        </div>
      ) : (
        <div className="hidden w-full lg:block">
          <DesktopFooter
            dictionary={dictionary}
            phoneContent={phoneContent?.data.body_html.replace(/<[^>]+>/g, "").trim() ?? ""}
            emailContent={emailContent?.data.body_html.replace(/<[^>]+>/g, "").trim() ?? ""}
          />
        </div>
      )}
    </footer>
  );
};

const DesktopFooter = ({
  dictionary,
  emailContent,
  phoneContent,
}: {
  dictionary: Dictionary;
  phoneContent: string;
  emailContent: string;
}) => {
  const { locale } = useLanguage();
  const alt = dictionary.alt as Record<string, string> | undefined;

  return (
    <div className="mx-auto w-full lg:max-w-[1072px]">
      <div className="flex w-full justify-between">
        <div>
          <div className="flex items-center gap-x-4">
            <LocaleLink
              locale={locale}
              className="flex items-center no-underline transition-opacity hover:opacity-80"
            >
              <ThemedImage
                src="/assets/images/nargold-logo.png"
                alt={alt?.nargoldLogo || "nargold"}
                width={40}
                height={40}
                preload
              />
            </LocaleLink>
            <div className="flex flex-col items-start">
              <div className="text-2xl font-bold text-foreground">نارگلد</div>
              <div className="mt-1 text-xs font-medium text-muted-foreground">
                پلتفرم خرید و فروش طلا و نقره آب شده
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-y-3">
            <a href={`tel:+${phoneContent}`} className="flex items-center gap-x-2 pl-4">
              <PhoneCall className="h-5! w-5! min-w-max text-muted-foreground" />
              <div className="max-w-[420px] text-xs font-medium text-muted-foreground">
                {phoneContent}
              </div>
            </a>
            <a href={`mailto:${emailContent}`} className="flex items-center gap-x-2 pl-4">
              <Mail className="h-5! w-5! min-w-max text-muted-foreground" />
              <div className="max-w-[420px] text-xs font-medium text-muted-foreground">
                {emailContent}
              </div>
            </a>
            {mainInfo.map((item) => (
              <div key={item.id} className="flex items-center gap-x-2 pl-4">
                {item.icon}
                <div className="max-w-[420px] text-xs font-medium text-muted-foreground">
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-x-2">
            {socials.map((item) => (
              <a
                key={item.id}
                href={item.link || undefined}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground"
              >
                {item.icon}
              </a>
            ))}
          </div>
        </div>

        <div className="flex gap-x-20">
          <div className="flex flex-col items-start gap-y-4">
            <div className="text-base font-bold text-foreground">بازارها</div>
            {markets.map((item) => (
              <Fragment key={item.id}>
                {item.code ? (
                  <LocaleLink
                    locale={locale}
                    path={`markets/${item.code.toLowerCase()}`}
                    className="text-sm font-medium text-muted-foreground"
                  >
                    {item.name}
                  </LocaleLink>
                ) : (
                  <span className="text-sm font-medium text-muted-foreground">{item.name}</span>
                )}
              </Fragment>
            ))}
          </div>

          <div className="flex flex-col items-start gap-y-4">
            <div className="text-base font-bold text-foreground">نارگلد</div>
            {navList.map((item) => (
              <Fragment key={item.id}>
                {item.link ? (
                  <LocaleLink
                    locale={locale}
                    path={item.link.replace(/^\//, "")}
                    className="text-sm font-medium text-muted-foreground"
                  >
                    {item.title}
                  </LocaleLink>
                ) : (
                  <span className="text-sm font-medium text-muted-foreground">{item.title}</span>
                )}
              </Fragment>
            ))}
          </div>

          <div className="flex flex-col items-start gap-y-4">
            <div className="text-base font-bold text-foreground">آکادمی</div>
            {academyList.map((item) => (
              <a
                key={item.id}
                href={item.link}
                className="text-sm font-medium text-muted-foreground"
                target="_blank"
                rel="noreferrer"
              >
                {item.title}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-9 flex w-full items-center justify-between rounded-2xl bg-primary-foreground p-4">
        <div className="flex items-center gap-x-2">
          <Smartphone className="h-5! w-5! text-foreground" />
          <div className="text-sm font-bold text-foreground">دانلود اپلیکیشن نارگلد</div>
        </div>
        <div className="flex items-center gap-x-2">
          {links.map((item) => (
            <a
              key={item.id}
              href={item.link}
              className="flex w-40 items-center justify-center gap-x-2 rounded-lg bg-primary/10 py-4"
            >
              {item.icon}
              <div className="text-xs font-medium text-muted-foreground">{item.title}</div>
            </a>
          ))}
        </div>
      </div>

      <div className="mt-9 flex w-full items-center justify-between gap-x-3 opacity-50">
        <p className="max-w-[500px] text-right text-xs font-medium text-muted-foreground">
          {" "}
          معاملات طلا و نقره آب شده همراه با ریسک بالاست. لطفاً قبل از سرمایه‌گذاری، بررسی‌های لازم
          را انجام دهید. پلتفرم هیچ‌گونه مسئولیتی در قبال زیان‌های شما ندارد
        </p>
        <div className="flex items-center gap-x-2">
          <p className="text-xs font-medium text-muted-foreground">
            تمامی حقوق مادی و معنوی این سایت برای پلتفرم نارگلد است © 1405
          </p>
          <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
          <p className="text-xs font-medium text-muted-foreground">v0.4.0</p>
        </div>
      </div>
    </div>
  );
};

const MobileFooter = ({
  dictionary,
  emailContent,
  phoneContent,
}: {
  dictionary: Dictionary;
  phoneContent: string;
  emailContent: string;
}) => {
  const { locale } = useLanguage();
  const alt = dictionary.alt as Record<string, string> | undefined;

  return (
    <div className="w-full">
      <div className="flex w-full items-center gap-x-4">
        <LocaleLink
          locale={locale}
          className="flex items-center no-underline transition-opacity hover:opacity-80"
        >
          <ThemedImage
            src="/assets/images/nargold-logo.png"
            alt={alt?.nargoldLogo || "nargold"}
            width={32}
            height={32}
            preload
            className="h-8 w-8"
          />
        </LocaleLink>
        <div className="flex flex-col items-start">
          <div className="text-xl font-bold text-foreground">نارگلد</div>
          <div className="mt-1 text-xs font-medium text-muted-foreground">
            &nbsp;پلتفرم خرید و فروش طلا و نقره آب شده
          </div>
        </div>
      </div>

      <div className="mt-6 flex w-full flex-col gap-y-3">
        <a href={`tel:+${phoneContent}`} className="flex items-center gap-x-2 pl-4">
          <PhoneCall className="h-5! w-5! min-w-max text-muted-foreground" />
          <div className="max-w-[420px] text-xs font-medium text-muted-foreground">
            {phoneContent}
          </div>
        </a>
        <a href={`mailto:${emailContent}`} className="flex items-center gap-x-2 pl-4">
          <Mail className="h-5! w-5! min-w-max text-muted-foreground" />
          <div className="max-w-[420px] text-xs font-medium text-muted-foreground">
            {emailContent}
          </div>
        </a>
        {mainInfo.map((item) => (
          <div key={item.id} className="flex items-center gap-x-2">
            {item.icon}
            <div className="text-xs font-medium text-muted-foreground">{item.value}</div>
          </div>
        ))}
      </div>

      <Accordion type="single" collapsible className="w-full">
        <div className="mt-6 flex w-full flex-col gap-y-2">
          <AccordionItem
            value="markets"
            className="rounded-lg border-none bg-primary-foreground px-4"
          >
            <AccordionTrigger>
              <h3 className="text-xs font-bold text-foreground">بازارها</h3>
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col items-start gap-y-4">
                {markets.map((item) => (
                  <Fragment key={item.id}>
                    {item.code ? (
                      <LocaleLink
                        locale={locale}
                        path={`markets/${item.code.toLowerCase()}`}
                        className="text-sm font-medium text-muted-foreground"
                      >
                        {item.name}
                      </LocaleLink>
                    ) : (
                      <span className="text-sm font-medium text-muted-foreground">{item.name}</span>
                    )}
                  </Fragment>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="nargold"
            className="rounded-lg border-none bg-primary-foreground px-4"
          >
            <AccordionTrigger>
              <h3 className="text-xs font-bold text-foreground">نارگلد</h3>
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col items-start gap-y-4">
                {navList.map((item) => (
                  <Fragment key={item.id}>
                    {item.link ? (
                      <LocaleLink
                        locale={locale}
                        path={item.link.replace(/^\//, "")}
                        className="text-sm font-medium text-muted-foreground"
                      >
                        {item.title}
                      </LocaleLink>
                    ) : (
                      <span className="text-sm font-medium text-muted-foreground">
                        {item.title}
                      </span>
                    )}
                  </Fragment>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="academy"
            className="rounded-lg border-none bg-primary-foreground px-4"
          >
            <AccordionTrigger>
              <h3 className="text-xs font-bold text-foreground">آکادمی</h3>
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col items-start gap-y-4">
                {academyList.map((item) => (
                  <a
                    key={item.id}
                    href={item.link}
                    className="text-sm font-medium text-muted-foreground"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {item.title}
                  </a>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </div>
      </Accordion>

      <div className="mt-6 flex w-full flex-col items-center gap-y-4 rounded-2xl bg-primary-foreground p-4">
        <div className="flex items-center justify-center gap-x-2">
          <Smartphone className="h-5! w-5! text-foreground" />
          <div className="text-sm font-bold text-foreground">دانلود اپلیکیشن نارگلد</div>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2">
          {links.map((item) => (
            <a
              key={item.id}
              href={item.link}
              className="flex w-[calc(50%-4px)] shrink-0 flex-col items-center justify-center gap-2 rounded-lg bg-primary/10 py-4"
            >
              {item.icon}
              <div className="text-xs font-medium text-muted-foreground">{item.title}</div>
            </a>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-x-4">
        {socials.map((item) => (
          <a
            key={item.id}
            href={item.link || undefined}
            target="_blank"
            rel="noreferrer"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground"
          >
            {item.icon}
          </a>
        ))}
      </div>

      <p className="mt-6 text-center text-xs font-medium text-muted-foreground opacity-50">
        {" "}
        معاملات طلا و نقره آب شده همراه با ریسک بالاست. لطفاً قبل از سرمایه‌گذاری، بررسی‌های لازم را
        انجام دهید. پلتفرم هیچ‌گونه مسئولیتی در قبال زیان‌های شما ندارد
      </p>

      <p className="mt-4 text-center text-xs font-medium text-muted-foreground opacity-50">
        {" "}
        تمامی حقوق مادی و معنوی این سایت برای صپلتفرم نارگلد است © 1405
      </p>
      <p className="mt-4 text-center text-xs font-medium text-muted-foreground opacity-50">
        {" "}
        v0.4.0
      </p>
    </div>
  );
};
