import type { Metadata } from "next";
import dynamic from "next/dynamic";

import { localeAlternates } from "@/lib/utils/locale-path";
import { resolveLocale } from "@/lib/utils/resolve-locale";

import { SectionSkeleton } from "../_components/section-skeleton";
import { getDictionary } from "../../../i18n";
import ContactHeroSection from "./_components/ContactHeroSection";

const ContactInfoSection = dynamic(() => import("./_components/ContactInfoSection"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-[488px]" />,
});

const ContactForm = dynamic(() => import("./_components/ContactForm"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-[520px]" />,
});

const StartTrade = dynamic(() => import("../_components/StartTrade"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-40" />,
});

const Footer = dynamic(
  () => import("../_components/footer").then((mod) => ({ default: mod.Footer })),
  {
    ssr: true,
    loading: () => <SectionSkeleton className="mt-10 h-64" />,
  },
);

interface ContactPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);

  const title = "تماس با نارگلد | پشتیبانی ۲۴ ساعته، آدرس شعبه و فرم تماس";
  const description =
    "راه‌های ارتباط با پشتیبانی نارگلد: تماس تلفنی، ایمیل، چت آنلاین، آدرس شعبه حضوری و فرم تماس با ما. ۷ روز هفته پاسخگوی شما هستیم.";

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://nargold-landing-demo.sajad-mahdian.workers.dev";
  const alternates = localeAlternates(baseUrl, lang, "contact");

  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates,
    openGraph: {
      type: "website",
      url: alternates.canonical,
      title,
      description,
      locale: lang === "fa" ? "fa_IR" : "en_US",
      alternateLocale: lang === "fa" ? ["en_US"] : ["fa_IR"],
    },
  };
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);
  const dict = await getDictionary(lang, ["common", "landing"]);

  return (
    <div className="min-h-screen w-screen overflow-x-hidden! bg-background">
      <ContactHeroSection />
      <ContactInfoSection />
      <ContactForm />
      {/* Mobile design goes straight from the form to the footer. */}
      <div className="hidden lg:block">
        <StartTrade />
      </div>
      <Footer dictionary={dict} />
    </div>
  );
}
