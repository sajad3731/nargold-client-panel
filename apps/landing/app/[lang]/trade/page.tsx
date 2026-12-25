import { resolveLocale } from "@/lib/utils/resolve-locale";

import { UnderDevelop } from "../_components/under-develop";
import { getDictionary } from "../../../i18n";

interface TradePageProps {
  params: Promise<{ lang: string }>;
}

export default async function TradePage({ params }: TradePageProps) {
  const { lang: langParam } = await params;
  const lang = resolveLocale(langParam);
  const dict = await getDictionary(lang, ["common", "landing"]);

  return <UnderDevelop dictionary={dict} />;
}
