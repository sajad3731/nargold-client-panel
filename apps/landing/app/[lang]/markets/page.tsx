import { Suspense } from "react";
import type { Metadata } from "next";
import dynamic from "next/dynamic";

import { getDictionary } from "@/i18n";
import { localeAlternates } from "@/lib/utils/locale-path";
import { resolveLocale } from "@/lib/utils/resolve-locale";

import { SectionSkeleton } from "../_components/section-skeleton";
import MarketsHeroSection from "./_components/MarketsHeroSection";
import { fetchCategoryDetail } from "./_lib/markets-api";

const MarketsList = dynamic(() => import("./_components/MarketsList"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-96" />,
});

const FeatureSection = dynamic(() => import("../_components/home-page/FeatureSection"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-64" />,
});

const BlogsSection = dynamic(() => import("./_components/BlogsSection"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-56" />,
});

const MarketsAboutSection = dynamic(() => import("./_components/AboutSection"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-48" />,
});

const MarketsFaq = dynamic(() => import("./_components/MarketsFaq"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-64" />,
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

const MarketCategoryHeroSection = dynamic(
  () => import("./(category)/_components/MarketCategoryHeroSection"),
  {
    ssr: true,
    loading: () => <SectionSkeleton className="h-72" />,
  },
);

const MarketCategoryList = dynamic(() => import("./(category)/_components/MarketCategoryList"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-96" />,
});

const MarketCategoryAboutSection = dynamic(
  () => import("./(category)/_components/MarketCategoryAboutSection"),
  {
    ssr: true,
    loading: () => <SectionSkeleton className="my-8 h-48" />,
  },
);

const MarketCategoryFaq = dynamic(() => import("./(category)/_components/MarketCategoryFaq"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-64" />,
});

interface MarketsPageProps {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);

  const title = "قیمت جهانی طلا, نقره و فلزات گران بها | نارگلد";
  const description =
    "مشاهده لحظه‌ای قیمت جهانی طلا، نقره و سایر فلزات گران‌بها در نارگلد. برای بررسی دقیق نوسانات بازار و تحلیل روندهای قیمتی امروز کلیک کنید. ";

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://nargold-landing-demo.sajad-mahdian.workers.dev";
  const alternates = localeAlternates(baseUrl, lang, "markets");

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

/**
 * `params` is resolved here because `[lang]/layout.tsx` declares it via
 * `generateStaticParams`, so it is known at prerender time. `searchParams` is not
 * — it is only available per request — so the whole `category`-dependent body is
 * pushed into `<MarketsPageContent>` behind `<Suspense>`, letting the route
 * prerender a shell instead of blocking. This route was fully dynamic (`ƒ`)
 * before Cache Components, so nothing regressed here.
 */
const MarketPage = async ({ params, searchParams }: MarketsPageProps) => {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);
  const dict = await getDictionary(lang, ["common", "landing"]);

  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-background">
          <SectionSkeleton className="h-72" />
          <SectionSkeleton className="my-8 h-96" />
          <SectionSkeleton className="my-8 h-64" />
        </div>
      }
    >
      <MarketsPageContent searchParams={searchParams} lang={lang} dict={dict} />
    </Suspense>
  );
};

const MarketsPageContent = async ({
  searchParams,
  lang,
  dict,
}: Pick<MarketsPageProps, "searchParams"> & {
  lang: ReturnType<typeof resolveLocale>;
  dict: Awaited<ReturnType<typeof getDictionary>>;
}) => {
  const resolvedSearchParams = await searchParams;
  const category = resolvedSearchParams?.category as string | undefined;

  // Warm category cache (hero + about).
  if (category) {
    await fetchCategoryDetail(category);
  }

  return (
    <>
      {category ? (
        <div className="min-h-screen w-screen overflow-x-hidden!">
          <MarketCategoryHeroSection category={category} />
          <MarketCategoryList activeCategory={category} />
          <FeatureSection className="hidden lg:block lg:pt-[57px]" />
          <BlogsSection lang={lang} dictionary={dict} category={category} />
          <Suspense fallback={<SectionSkeleton className="my-8 h-48" />}>
            <MarketCategoryAboutSection category={category} />
          </Suspense>
          <MarketCategoryFaq dictionary={dict} category={category} />
          <StartTrade />
          <Footer dictionary={dict} />
        </div>
      ) : (
        <div className="min-h-screen w-full bg-background">
          <MarketsHeroSection />
          <MarketsList activeCategory="all" />
          <FeatureSection className="hidden lg:block lg:pt-[57px]" />
          <BlogsSection lang={lang} dictionary={dict} />
          <Suspense fallback={<SectionSkeleton className="my-8 h-48" />}>
            <MarketsAboutSection />
          </Suspense>
          <MarketsFaq dictionary={dict} />
          <StartTrade />
          <Footer dictionary={dict} />
        </div>
      )}
    </>
  );
};

export default MarketPage;
