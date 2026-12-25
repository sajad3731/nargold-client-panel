import { getDictionary } from "@/i18n";
import { resolveLocale } from "@/lib/utils/resolve-locale";

import { Footer } from "../_components/footer";
import StartTrade from "../_components/StartTrade";
import TermsContent from "./_components/TermsContent";

interface TermsOfUsePageProps {
  params: Promise<{ lang: string }>;
}

const TermsOfUse = async ({ params }: TermsOfUsePageProps) => {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);
  const dict = await getDictionary(lang, ["common", "landing"]);
  return (
    <div>
      <TermsContent />
      <StartTrade />
      <Footer dictionary={dict} />
    </div>
  );
};

export default TermsOfUse;
