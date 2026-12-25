import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getDictionary } from "@/i18n";
import { isPublicFeatureVisible, PUBLIC_FEATURE_KEYS } from "@/lib/features/features";
import { localeAlternates } from "@/lib/utils/locale-path";
import { resolveLocale } from "@/lib/utils/resolve-locale";

import { Footer } from "../_components/footer";
import StartTrade from "../_components/StartTrade";
import ReferralFaq from "./_components/ReferralFaq";
import ReferralHeroSection from "./_components/ReferralHeroSection";
import ReferralStepsSection from "./_components/ReferralStepsSection";
import ReferralWhyAndLevelsSection from "./_components/ReferralWhyAndLevelsSection";

// The page calls `notFound()` when LANDING_REFERRAL is HIDDEN, and dev-only
// instant validation reports any thrown error as "Could not validate
// `instant`". Opt out so a hidden page doesn't surface that overlay.
export const instant = false;

interface ReferralPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://nargold-landing-demo.sajad-mahdian.workers.dev";
  const alternates = localeAlternates(baseUrl, lang, "referral");

  return {
    robots: { index: true, follow: true },
    alternates,
    openGraph: {
      url: alternates.canonical,
    },
  };
}

const ReferralPage = async ({ params }: ReferralPageProps) => {
  if (!(await isPublicFeatureVisible(PUBLIC_FEATURE_KEYS.LANDING_REFERRAL))) {
    notFound();
  }
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);
  const dict = await getDictionary(lang, ["common", "landing"]);
  return (
    <div className="w-full pt-16 lg:pt-20">
      <ReferralHeroSection />
      <ReferralStepsSection />
      <ReferralWhyAndLevelsSection />
      <ReferralFaq />
      <StartTrade />
      <Footer dictionary={dict} />
    </div>
  );
};

export default ReferralPage;
