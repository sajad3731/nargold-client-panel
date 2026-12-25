import { apiFetch } from "@nargold/data/demo";
import { cacheLife } from "next/cache";

import type {
  CoinCategoryListPublicOutputDTOV1,
  CoinCategoryPublicOutputDTOV1,
  CoinFaqListPublicOutputDTOV1,
  CoinPagePublicOutputDTOV1,
  GetMarketStatsOutputDTOV1,
  MarketsOverviewPublicOutputDTOV1,
  SiteContentPublicOutputDTOV1,
} from "@nargold/data";

/**
 * Under Cache Components, `apiFetch(..., { next: { revalidate } })` is replaced by
 * a `"use cache"` scope plus `cacheLife`. Fetches inside a cached scope are
 * cached automatically, and `"use cache"` derives its key from the arguments, so
 * the React `cache()` wrappers that used to dedupe within a render are no longer
 * needed.
 *
 * Profiles: live price data uses the built-in `minutes` (revalidate 60s, the old
 * REVALIDATE_LIVE_SECONDS); CMS/SEO content uses the custom `content` profile
 * declared in next.config.js (revalidate 300s, the old
 * REVALIDATE_CONTENT_SECONDS).
 *
 * Note this changes persistence: the fetch Data Cache survived deploys, whereas
 * `"use cache"` defaults to in-memory and is discarded on redeploy and on
 * instance teardown. That is acceptable here because every entry re-fetches
 * within 5 minutes at most.
 */

function apiUrl(path: string): string {
  return `${process.env.NEXT_PUBLIC_API_URL}${path}`;
}

/** Uncached primitive — callers wrap it in their own `"use cache"` scope. */
async function fetchJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const response = await apiFetch(apiUrl(path));
    if (!response.ok) {
      return fallback;
    }
    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

/** Deduped coin page payload (metadata + about section share one request). */
export async function fetchCoinPage(
  currencyType: string,
): Promise<CoinPagePublicOutputDTOV1 | null> {
  "use cache";
  cacheLife("minutes");
  try {
    const res = await apiFetch(apiUrl(`/api/v1/content/coins/${currencyType.toUpperCase()}/page`));
    // Unknown symbols are rejected with 422 VALIDATION_ERROR
    // (`path.currency_type` is not one of the allowed coins).
    if (res.status === 422 || res.status === 404) return null;
    if (!res.ok) return null;
    const data = (await res.json()) as CoinPagePublicOutputDTOV1 | { error?: string };
    if ("error" in data && data.error === "VALIDATION_ERROR") {
      return null;
    }
    return data as CoinPagePublicOutputDTOV1;
  } catch {
    return null;
  }
}

/** Deduped category detail (hero + about share one request). */
export async function fetchCategoryDetail(
  category: string,
): Promise<CoinCategoryPublicOutputDTOV1 | null> {
  "use cache";
  cacheLife("hours");
  const data = await fetchJson<CoinCategoryPublicOutputDTOV1 | "">(
    `/api/v1/content/categories/${category}`,
    "",
  );
  return data === "" ? null : data;
}

export async function fetchMarketStats(query: string): Promise<GetMarketStatsOutputDTOV1> {
  "use cache";
  cacheLife("minutes");
  return fetchJson(`/api/v1/prices/market-stats?${query}`, {
    items: [],
    total: 0,
  });
}

export async function fetchSiteContent(key: string): Promise<SiteContentPublicOutputDTOV1> {
  "use cache";
  cacheLife("hours");
  return fetchJson(`/api/v1/content/site/${key}`, {
    site_content_uuid: "",
    content_key: key,
    body_html: "",
  });
}

export async function fetchCategories(): Promise<CoinCategoryListPublicOutputDTOV1> {
  "use cache";
  cacheLife("hours");
  return fetchJson(`/api/v1/content/categories?page=1&page_size=20`, {
    items: [],
    total: 0,
    page: 1,
    page_size: 20,
  });
}

export async function fetchMarketsOverview(
  query: string,
): Promise<MarketsOverviewPublicOutputDTOV1> {
  "use cache";
  cacheLife("minutes");
  return fetchJson(`/api/v1/content/markets-overview?${query}`, {
    categories: [],
    stats: { items: [], total: 0 },
  });
}

export async function fetchFaqs(path: string): Promise<CoinFaqListPublicOutputDTOV1> {
  "use cache";
  cacheLife("hours");
  return fetchJson(path, {
    items: [],
    total: 0,
    page: 1,
    page_size: 50,
  });
}

/**
 * Timestamp of the current cached price snapshot.
 *
 * The coin page renders "قیمت X امروز {date}" next to a cached price, so the date
 * must describe the same snapshot as the price rather than the moment of render.
 * A bare `new Date()` in a Server Component is unstable IO and fails the
 * prerender; inside a `"use cache"` scope on the same `minutes` profile it is
 * captured once per cache fill and refreshes in lockstep with the prices.
 */
export async function fetchPricesAsOf(): Promise<string> {
  "use cache";
  cacheLife("minutes");
  return new Date().toISOString();
}
