import { Suspense } from "react";
import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { notFound, redirect } from "next/navigation";
import { lang as langRootParam } from "next/root-params";

import type { CoinPagePublicOutputDTOV1 } from "@nargold/data";

import { getDictionary } from "@/i18n";
import { localeAlternates, localePath } from "@/lib/utils/locale-path";
import { resolveLocale } from "@/lib/utils/resolve-locale";

import { fetchCategoryDetail, fetchCoinPage, fetchMarketsOverview } from "../_lib/markets-api";
import { SectionSkeleton } from "../../_components/section-skeleton";
import { MarketDetailLazy, PriceBoardLazy } from "./_components/client-only";
import MarketHeroSection from "./_components/HeroSection";

const Comparison = dynamic(() => import("./_components/Comparison"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-56" />,
});

const MarketBanner = dynamic(() => import("./_components/MarketBanner"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-40" />,
});

const MarketCategories = dynamic(() => import("./_components/MarketCategories"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-48" />,
});

const MarketAboutSection = dynamic(() => import("./_components/MarketAboutSection"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-48" />,
});

const MarketFaq = dynamic(() => import("./_components/MarketFaq"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-64" />,
});

const StartTrade = dynamic(() => import("../../_components/StartTrade"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-40" />,
});

const Footer = dynamic(
  () => import("../../_components/footer").then((mod) => ({ default: mod.Footer })),
  {
    ssr: true,
    loading: () => <SectionSkeleton className="mt-10 h-64" />,
  },
);

interface CoinPageProps {
  params: Promise<{ lang: string; code: string }>;
}

/**
 * Without this, `[code]` is unknown at prerender time, which makes the shared
 * `Header`'s `usePathname()` suspend and blocks the whole route from prerendering.
 * Returning the live coin list lets each coin page prerender with the site chrome
 * in its static shell.
 *
 * Cache Components requires at least one param, and an empty array raises
 * `empty-generate-static-params`, so fall back to a known coin if the API is
 * unreachable at build time. Codes not listed here still render on request.
 */
export async function generateStaticParams() {
  const overview = await fetchMarketsOverview("");
  const codes = overview.stats.items
    .map((item) => item.currency?.code?.toLowerCase())
    .filter((code): code is string => Boolean(code));

  return (codes.length > 0 ? codes : ["gold18"]).map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; code: string }>;
}): Promise<Metadata> {
  const { lang: langParam, code } = await params;
  const lang = resolveLocale(langParam);

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://nargold-landing-demo.sajad-mahdian.workers.dev";
  const alternates = localeAlternates(baseUrl, lang, `markets/${code.toLowerCase()}`);
  const canonicalFallback: Metadata = {
    alternates,
    openGraph: { url: alternates.canonical },
  };

  let coin: CoinPagePublicOutputDTOV1 | null;
  try {
    coin = await fetchCoinPage(code);
  } catch {
    return canonicalFallback;
  }

  if (!coin) {
    return canonicalFallback;
  }

  const meta = coin?.description?.currency_type_meta;
  const coinName = lang === "fa" ? meta?.persian_name : meta?.english_name;
  const logo = meta?.logo_url;

  // `description` comes back null for coins with no authored CMS content, which
  // otherwise renders a literal "قیمت undefined ..." title and meta description.
  // Fall back to the layout's defaults instead, matching the `!coin` guard above.
  if (!coinName) {
    return canonicalFallback;
  }

  const title = `قیمت ${coinName} لحظه ای + نمودار | نارگلد`;

  const description = `استعلام قیمت آنلاین ${coinName} در بازار تهران. بررسی روند تغییرات، نمودار امروز ${coinName} و نرخ دقیق خرید و فروش روزانه برای سرمایه‌گذاری امن.`;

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
      ...(logo && { images: [{ url: logo, alt: `${coinName} logo` }] }),
    },
  };
}

/**
 * Under Partial Prefetching one App Shell is built per route and shared by every
 * `<Link>` to it, so reading the `params` promise here at all — even only for
 * `lang` — counts as URL data and ties the shell to one coin
 * (`instant-shell-url-data`).
 *
 * `lang` therefore comes from `next/root-params`, which is exactly what it is for:
 * root-level params reachable from any Server Component without going through the
 * route's `params`. The whole coin body sits in one `<Suspense>` so an unknown
 * code can call `notFound()` before any coin chrome is rendered.
 */
const CoinPage = async ({ params }: CoinPageProps) => {
  const lang = resolveLocale(await langRootParam());
  const dict = await getDictionary(lang, ["common", "landing"]);

  return (
    <Suspense fallback={<SectionSkeleton className="min-h-screen" />}>
      <ResolvedCoinPage params={params} lang={lang} dict={dict} />
    </Suspense>
  );
};

const ResolvedCoinPage = async ({
  params,
  lang,
  dict,
}: CoinPageProps & {
  lang: ReturnType<typeof resolveLocale>;
  dict: Awaited<ReturnType<typeof getDictionary>>;
}) => {
  const { code } = await params;
  const coin = await fetchCoinPage(code);
  if (!coin) {
    const category = await fetchCategoryDetail(code);
    if (category) {
      redirect(localePath(lang, `markets?category=${category.slug}`));
    }
    // 422 VALIDATION_ERROR (unknown currency_type) and any other miss.
    notFound();
  }

  return (
    <div className="min-h-screen w-screen overflow-x-hidden!">
      <CoinHeadline code={code} />
      <Comparison />
      <MarketBanner />
      <MarketCategories />
      <CoinNarrative code={code} dict={dict} />
      <StartTrade />
      <Footer dictionary={dict} />
    </div>
  );
};

const CoinHeadline = async ({ code }: { code: string }) => {
  const upper = code.toUpperCase();

  return (
    <>
      <MarketHeroSection code={upper} />
      <MarketDetailLazy code={upper} />
      <PriceBoardLazy code={upper} />
    </>
  );
};

const CoinNarrative = async ({
  code,
  dict,
}: {
  code: string;
  dict: Awaited<ReturnType<typeof getDictionary>>;
}) => {
  const upper = code.toUpperCase();

  return (
    <>
      <MarketAboutSection code={upper} />
      <MarketFaq dictionary={dict} code={upper} />
    </>
  );
};

export default CoinPage;
