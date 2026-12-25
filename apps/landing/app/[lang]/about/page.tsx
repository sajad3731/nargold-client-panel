import type { Metadata } from "next";
import dynamic from "next/dynamic";

import { localeAlternates } from "@/lib/utils/locale-path";
import { resolveLocale } from "@/lib/utils/resolve-locale";

import { SectionSkeleton } from "../_components/section-skeleton";
import { getDictionary } from "../../../i18n";
import AbotHeroSection from "./_components/HeroSection";

const Description = dynamic(() => import("./_components/Description"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-48" />,
});

const License = dynamic(() => import("./_components/License"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-64" />,
});

const Ownership = dynamic(() => import("./_components/Ownership"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-72" />,
});

const Philosophy = dynamic(() => import("./_components/Philosophy"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-56" />,
});

const Principles = dynamic(() => import("./_components/Principles"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-80" />,
});

const Beginning = dynamic(() => import("./_components/Beginning"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-64" />,
});

const AboutStartTrade = dynamic(() => import("./_components/AboutStartTrade"), {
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

interface AboutPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);

  const title = "درباره پلتفرم طلا آب شده نارگلد | تیم، مجوزها، امنیت و شفافیت ";
  const description =
    "معرفی  پلتفرم طلا آب شده نارگلد ، تیم، مسیر رشد، راه‌های تماس، امنیت و سیاست‌های کلیدی";

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://nargold-landing-demo.sajad-mahdian.workers.dev";
  const alternates = localeAlternates(baseUrl, lang, "about");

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

export default async function AboutPage({ params }: AboutPageProps) {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);
  const dict = await getDictionary(lang, ["common", "landing"]);

  return (
    <div className="min-h-screen w-screen overflow-x-hidden! bg-background">
      <AbotHeroSection />
      <Description />
      <License />
      <Ownership />
      <Philosophy />
      <Principles />
      <Beginning />
      <AboutStartTrade />
      <Footer dictionary={dict} />
    </div>
  );
}
