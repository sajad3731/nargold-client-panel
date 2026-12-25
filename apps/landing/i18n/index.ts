import {
  defaultLocale,
  isValidLocale,
  type Dictionary,
  type Locale,
  type Namespace,
} from "@nargold/i18n";

// Static imports for all dictionaries
import enCommon from "../../../libs/i18n/locales/en/common.json";
import enLanding from "../../../libs/i18n/locales/en/landing.json";
import faCommon from "../../../libs/i18n/locales/fa/common.json";
import faLanding from "../../../libs/i18n/locales/fa/landing.json";

const dictionaries: Record<Locale, Record<string, Dictionary>> = {
  en: {
    common: enCommon,
    landing: enLanding,
  },
  fa: {
    common: faCommon,
    landing: faLanding,
  },
};

/**
 * Get dictionary for a specific locale and namespaces
 */
export async function getDictionary(
  locale: string,
  namespaces: Namespace[] = ["common", "landing"],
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

export const interpolate = (str: string, vars: Record<string, string>) =>
  str.replace(/{{(\w+)}}/g, (_, key: string) => vars[key] ?? key);
