import { cacheLife } from "next/cache";

import { IS_DEMO } from "@nargold/data/demo";

const WP_API = "https://example.com/blog/wp-json/wp/v2";

export interface WpPost {
  id: number;
  slug: string;
  link: string;
  date: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  featured_media: number;
  _embedded?: {
    "wp:featuredmedia"?: Array<{
      source_url: string;
      alt_text: string;
    }>;
  };
}

/**
 * Which WordPress category to query for a markets category slug.
 * Overview and `crypto` use the latest posts. `silver` has its own category.
 * Every other market category (coin, fund, coin-bubble, gold, ...) uses gold.
 */
export function resolveBlogCategorySlug(marketCategory?: string): string | null {
  if (!marketCategory || marketCategory === "crypto") {
    return null;
  }
  if (marketCategory === "silver") {
    return "silver";
  }
  return "gold";
}

const DEMO_POSTS = [
  "راهنمای خرید اولین گرم طلا",
  "تفاوت طلای آب‌شده و سکه",
  "طلای دیجیتال چیست؟",
  "چطور امنیت حساب را بالا ببریم",
];

async function fetchLatestPosts(count: number): Promise<WpPost[]> {
  if (IS_DEMO) {
    return DEMO_POSTS.slice(0, count).map((title, i) => ({
      id: i + 1,
      slug: `demo-post-${i + 1}`,
      link: "#",
      date: new Date(Date.UTC(2026, 10, 20 - i * 6)).toISOString(),
      title: { rendered: title },
      excerpt: { rendered: "<p>این متن نمونه است و فقط برای نمایش ظاهر سایت در نسخه آزمایشی استفاده می‌شود.</p>" },
      featured_media: 0,
    }));
  }
  const res = await fetch(`${WP_API}/posts?per_page=${count}&_embed=wp:featuredmedia`);
  if (!res.ok) throw new Error("Failed to fetch blog posts");
  return (await res.json()) as WpPost[];
}

/**
 * Lives here rather than in BlogsSection.tsx because that component is pulled
 * into the client graph by `next/dynamic({ loading })` in markets/page.tsx, and
 * `"use cache"` cannot be declared inline in a Client Component.
 *
 * Was `next: { revalidate: 3600 }` on the fetch. When `wpCategorySlug` is set,
 * posts come from that WordPress category; a missing category or an empty
 * result falls back to the latest posts.
 */
export async function getBlogPosts(count = 4, wpCategorySlug?: string | null): Promise<WpPost[]> {
  "use cache";
  cacheLife("hours");

  if (wpCategorySlug && !IS_DEMO) {
    try {
      const categoryRes = await fetch(
        `${WP_API}/categories?slug=${encodeURIComponent(wpCategorySlug)}`,
      );
      if (categoryRes.ok) {
        const categories = (await categoryRes.json()) as Array<{ id: number }>;
        const categoryId = categories[0]?.id;
        if (categoryId !== undefined && categoryId > 0) {
          const postsRes = await fetch(
            `${WP_API}/posts?per_page=${count}&categories=${categoryId}&_embed=wp:featuredmedia`,
          );
          if (postsRes.ok) {
            const posts = (await postsRes.json()) as WpPost[];
            if (posts.length > 0) return posts;
          }
        }
      }
    } catch {
      // Fall through to the latest posts.
    }
  }

  return fetchLatestPosts(count);
}
