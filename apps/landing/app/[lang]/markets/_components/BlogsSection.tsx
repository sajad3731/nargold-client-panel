import { ChevronLeft, ChevronRight } from "lucide-react";

import type { Dictionary, Locale } from "@nargold/i18n";
import { Button } from "@nargold/uikit";

import { getBlogPosts, resolveBlogCategorySlug } from "../_lib/blog-api";

interface BlogsSectionProps {
  dictionary: Dictionary;
  lang: Locale;
  category?: string;
}

const BlogsSection = async ({ lang, category }: BlogsSectionProps) => {
  const isRtl = lang === "fa";
  const posts = await getBlogPosts(4, resolveBlogCategorySlug(category));

  return (
    <section className="w-full bg-primary-foreground py-10 md:px-4">
      <div className="mx-auto w-full max-w-[1040px]">
        <div className="flex w-full items-center justify-between px-4 md:px-0">
          <h2 className="text-base font-bold text-foreground">راهنمای شروع</h2>
          <a href={process.env.NEXT_PUBLIC_BLOG_URL} target="_blank">
            <Button size="sm" variant="outline" className="bg-transparent">
              همه مقالات
              {isRtl ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </a>
        </div>
        <div className="scroll-hide mt-4 flex w-full items-center gap-x-6 overflow-x-auto">
          {posts?.map((item) => (
            <a
              key={item.id}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="w-3/5 shrink-0 first:mr-4 last:ml-4 md:flex-1! md:first:mr-0 md:last:ml-0"
            >
              <div className="relative aspect-[1/0.67] w-full overflow-hidden rounded-lg bg-border">
                {item._embedded?.["wp:featuredmedia"]?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element -- remote WordPress media of unknown size, host not in remotePatterns
                  <img
                    alt=""
                    src={item._embedded?.["wp:featuredmedia"]?.[0].source_url}
                    className="h-full w-full object-cover object-center"
                  />
                )}
                {/* <div className="absolute bottom-1 left-4 p-2 rounded-full bg-background/70 flex items-center gap-x-1 z-2">
                  <Clock3 className="w-4 h-4 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground">
                    3 دقیقه
                  </span>
                </div> */}
              </div>
              <span className="mt-2 inline-block text-sm font-bold text-foreground">
                {item.title.rendered}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlogsSection;
