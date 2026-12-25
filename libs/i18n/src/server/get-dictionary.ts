import { defaultLocale, isValidLocale } from "../config";
import type { Dictionary, Locale, Namespace } from "../types";

/**
 * Dictionary cache to avoid re-importing on every request
 */
const dictionaryCache = new Map<string, Dictionary>();

/**
 * Import a single dictionary file
 */
async function importDictionary(locale: Locale, namespace: Namespace): Promise<Dictionary> {
  const cacheKey = `${locale}:${namespace}`;

  const cached = dictionaryCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    // Dynamic import with the correct path
    // Note: Apps need to configure their bundler to resolve these paths
    const dict = (await import(`../../locales/${locale}/${namespace}.json`)) as
      { default: Dictionary } | Dictionary;
    const resolved = ("default" in dict ? dict.default : dict) as Dictionary;
    dictionaryCache.set(cacheKey, resolved);
    return resolved;
  } catch (error) {
    console.warn(
      `Dictionary not found: ${locale}/${namespace}.json`,
      error instanceof Error ? error.message : error,
    );
    return {};
  }
}

/**
 * Merge multiple dictionaries into one
 */
function mergeDictionaries(dictionaries: Dictionary[]): Dictionary {
  return dictionaries.reduce((merged, dict) => {
    return { ...merged, ...dict };
  }, {});
}

/**
 * Get dictionary for a specific locale and namespace
 *
 * @example
 * ```ts
 * const dict = await getDictionary("fa", "common");
 * ```
 */
export async function getDictionary(locale: string, namespace: Namespace): Promise<Dictionary> {
  const validLocale = isValidLocale(locale) ? locale : defaultLocale;
  return importDictionary(validLocale, namespace);
}

/**
 * Get merged dictionary for multiple namespaces
 *
 * @example
 * ```ts
 * // In a Next.js page
 * const dict = await getDictionaryForNamespaces("fa", ["common", "landing"]);
 * ```
 */
export async function getDictionaryForNamespaces(
  locale: string,
  namespaces: Namespace[],
): Promise<Dictionary> {
  const validLocale = isValidLocale(locale) ? locale : defaultLocale;

  const dictionaries = await Promise.all(namespaces.map((ns) => importDictionary(validLocale, ns)));

  return mergeDictionaries(dictionaries);
}

/**
 * Clear dictionary cache (useful for development hot reload)
 */
export function clearDictionaryCache(): void {
  dictionaryCache.clear();
}
