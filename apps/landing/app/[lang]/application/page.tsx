import { Suspense } from "react";
import type { Metadata } from "next";
import dynamic from "next/dynamic";

import { getDictionary } from "@/i18n";
import { localeAlternates } from "@/lib/utils/locale-path";
import { resolveLocale } from "@/lib/utils/resolve-locale";

import { ShortFeaturesSection } from "../_components/home-page/ShortFeaturesSection";
import { SectionSkeleton } from "../_components/section-skeleton";
import ApplicationHeroSection from "./_components/HeroSection";
import OpenInApp from "./_components/OpenInApp";

const FeatureSection = dynamic(() => import("../_components/home-page/FeatureSection"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-64" />,
});

const ApplicationFaq = dynamic(() => import("./_components/Faq"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-64" />,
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

interface ApplicationPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);

  const title = "دانلود اپلیکیشن نارگلد | خرید هوشمند طلا، سکه و نقره | نصب سریع";
  const description =
    "اپلیکیشن نارگلد را نصب کنید و قیمت لحظه‌ای طلا، سکه و نقره را در جیب خود داشته باشید. خرید بدون حباب، هشدار قیمت و ثبت سفارش فیزیکی با بالاترین امنیت در گوشی شما. همین حالا دانلود کنید!";

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://nargold-landing-demo.sajad-mahdian.workers.dev";
  const alternates = localeAlternates(baseUrl, lang, "application");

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
    },
  };
}

const ApplicationPage = async ({ params }: ApplicationPageProps) => {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);
  const dict = await getDictionary(lang, ["common", "landing"]);

  return (
    <div className="min-h-screen w-screen overflow-x-hidden!">
      <Suspense fallback={null}>
        <OpenInApp dictionary={dict} />
      </Suspense>
      <ApplicationHeroSection lang={lang} />
      <ShortFeaturesSection />
      <FeatureSection />
      <ApplicationFaq dictionary={dict} />
      <StartTrade />
      <Footer dictionary={dict} />
    </div>
  );
};

export default ApplicationPage;
