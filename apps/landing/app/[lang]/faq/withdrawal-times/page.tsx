import type { Metadata } from "next";
import dynamic from "next/dynamic";

import { localeAlternates, localeUrl } from "@/lib/utils/locale-path";
import { resolveLocale } from "@/lib/utils/resolve-locale";
import { safeJsonLd } from "@/lib/utils/safe-json-ld";

import { SectionSkeleton } from "../../_components/section-skeleton";
import StartTrade from "../../_components/StartTrade";
import { getDictionary } from "../../../../i18n";
import { faqData } from "./_components/constants";
import WithdrawalTimesHeroSection from "./_components/WithdrawalTimesHeroSection";

const ScheduleSection = dynamic(() => import("./_components/ScheduleSection"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-96" />,
});

const WithdrawalTimesFaq = dynamic(() => import("./_components/WithdrawalTimesFaq"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-80" />,
});

const Footer = dynamic(
  () => import("../../_components/footer").then((mod) => ({ default: mod.Footer })),
  {
    ssr: true,
    loading: () => <SectionSkeleton className="mt-10 h-64" />,
  },
);

const PAGE_PATH = "faq/withdrawal-times";
const PAGE_TITLE = "زمان واریز برداشت تومانی در نارگلد | ساعت‌های سیکل پایا";
const PAGE_DESCRIPTION =
  "برداشت به حساب بانک صادرات آنی است و برای سایر بانک‌ها مبلغ در اولین سیکل پایا واریز می‌شود. ساعت‌های سیکل پایا در روزهای هفته و زمان تقریبی نشستن پول در حساب.";
const PUBLISHED_AT = "2026-10-24T00:00:00.000Z";
const MODIFIED_AT = "2026-10-24T00:00:00.000Z";

const getBaseUrl = () => process.env.NEXT_PUBLIC_BASE_URL || "https://nargold-landing-demo.sajad-mahdian.workers.dev";

interface WithdrawalTimesPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);
  const alternates = localeAlternates(getBaseUrl(), lang, PAGE_PATH);

  return {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    robots: { index: true, follow: true },
    alternates,
    openGraph: {
      type: "website",
      url: alternates.canonical,
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      locale: lang === "fa" ? "fa_IR" : "en_US",
    },
  };
}

function buildJsonLd(pageUrl: string, homeUrl: string) {
  const baseUrl = getBaseUrl();

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`,
        name: "Nargold",
        alternateName: "نارگلد",
        url: baseUrl,
        logo: {
          "@type": "ImageObject",
          "@id": `${baseUrl}/#logo`,
          url: `${baseUrl}/assets/images/dark/nargold-logo.png`,
          caption: "نارگلد",
        },
        sameAs: [
          "https://www.instagram.com/nargold_official/",
          "https://www.linkedin.com/company/nargold/",
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}/#webpage`,
        url: pageUrl,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        publisher: { "@id": `${baseUrl}/#organization` },
        datePublished: PUBLISHED_AT,
        dateModified: MODIFIED_AT,
        inLanguage: "fa-IR",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}/#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "نارگلد", item: homeUrl },
          { "@type": "ListItem", position: 2, name: "زمان واریز برداشت", item: pageUrl },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}/#faq`,
        mainEntity: faqData.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };
}

const WithdrawalTimesPage = async ({ params }: WithdrawalTimesPageProps) => {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);
  const dict = await getDictionary(lang, ["common", "landing"]);
  const baseUrl = getBaseUrl();
  const jsonLd = buildJsonLd(localeUrl(baseUrl, lang, PAGE_PATH), localeUrl(baseUrl, lang, ""));

  return (
    <div className="min-h-screen w-screen overflow-x-hidden! bg-background">
      {/* A plain <script>, not next/script: structured data must be in the server HTML. */}
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger -- static JSON-LD, `<` escaped by safeJsonLd
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <WithdrawalTimesHeroSection lang={lang} />
      <ScheduleSection />
      <WithdrawalTimesFaq />
      <StartTrade />
      <Footer dictionary={dict} />
    </div>
  );
};

export default WithdrawalTimesPage;
