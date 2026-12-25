import { resolveLocale } from "@/lib/utils/resolve-locale";

import { UnderDevelop } from "../_components/under-develop";
import { getDictionary } from "../../../i18n";

interface SupportPageProps {
  params: Promise<{ lang: string }>;
}

export default async function SupportPage({ params }: SupportPageProps) {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);
  const dict = await getDictionary(lang, ["common", "landing"]);

  return <UnderDevelop dictionary={dict} />;
}
