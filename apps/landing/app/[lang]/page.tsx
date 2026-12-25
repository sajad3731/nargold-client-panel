import dynamic from "next/dynamic";

import { resolveLocale } from "@/lib/utils/resolve-locale";

import { getDictionary } from "../../i18n";
import HeroSection from "./_components/home-page/HeroSection";
import { PriceSectionLazy } from "./_components/home-page/PriceSection.lazy";
import { ShortFeaturesSection } from "./_components/home-page/ShortFeaturesSection";
import { SectionSkeleton } from "./_components/section-skeleton";

const FeatureSection = dynamic(() => import("./_components/home-page/FeatureSection"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-64" />,
});

const Licenses = dynamic(() => import("./_components/home-page/Licenses"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-10 h-56" />,
});

const Application = dynamic(() => import("./_components/home-page/Application"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-80" />,
});

const About = dynamic(() => import("./_components/home-page/About"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-48" />,
});

const StartTrade = dynamic(() => import("./_components/StartTrade"), {
  ssr: true,
  loading: () => <SectionSkeleton className="my-8 h-40" />,
});

const Footer = dynamic(
  () => import("./_components/footer").then((mod) => ({ default: mod.Footer })),
  {
    ssr: true,
    loading: () => <SectionSkeleton className="mt-10 h-64" />,
  },
);

interface HomePageProps {
  params: Promise<{ lang: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);
  const dict = await getDictionary(lang, ["common", "landing"]);

  return (
    <div className="min-h-screen w-full bg-background">
      <HeroSection />
      <ShortFeaturesSection />
      <PriceSectionLazy />
      <FeatureSection />
      <Licenses />
      <Application />
      <About />
      <StartTrade />
      <Footer dictionary={dict} />
    </div>
  );
}
