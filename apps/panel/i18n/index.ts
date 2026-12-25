import {
  defaultLocale,
  isValidLocale,
  type Dictionary,
  type Locale,
  type Namespace,
} from "@nargold/i18n";

// Static imports for all dictionaries
import enCommon from "../../../libs/i18n/locales/en/common.json";
import enPanel from "../../../libs/i18n/locales/en/panel.json";
import faCommon from "../../../libs/i18n/locales/fa/common.json";
import faPanel from "../../../libs/i18n/locales/fa/panel.json";

const dictionaries: Record<Locale, Record<string, Dictionary>> = {
  en: {
    common: enCommon,
    panel: enPanel,
  },
  fa: {
    common: faCommon,
    panel: faPanel,
  },
};

/**
 * Get dictionary for a specific locale and namespaces
 */
export async function getDictionary(
  locale: string,
  namespaces: Namespace[] = ["common", "panel"],
): Promise<Dictionary> {
  const validLocale = isValidLocale(locale) ? locale : defaultLocale;
  const localeDicts = dictionaries[validLocale];

  return namespaces.reduce((merged, ns) => {
    const nsDict = localeDicts[ns] ?? {};
    return { ...merged, ...nsDict };
  }, {} as Dictionary);
}

/**
 * Get specific namespace dictionary
 */
export async function getNamespaceDictionary(
  locale: string,
  namespace: Namespace,
): Promise<Dictionary> {
  const validLocale = isValidLocale(locale) ? locale : defaultLocale;
  return dictionaries[validLocale][namespace] ?? {};
}
