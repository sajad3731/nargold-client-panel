import { ChevronLeft, Coins, LayoutGrid } from "lucide-react";

import type { ContentMarketStatsItemOutputDTOV1 } from "@nargold/data";
import { Button, GoldsIcon, GoldsOutlineIcon } from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import { LocaleLink } from "@/lib/components/locale-link";

import { fetchCategories, fetchMarketsOverview } from "../_lib/markets-api";
import StatefulText from "../../_components/stateful-text";

interface Props {
  activeCategory: string;
}

const CategoryIcon = ({ slug, className }: { slug: string; className?: string }) => {
  switch (slug) {
    case "gold":
      return <GoldsIcon className={className} />;

    case "silver":
      return <GoldsOutlineIcon className={className} />;

    default:
      return <Coins className={className} />;
  }
};

const MarketsList = async ({ activeCategory }: Props) => {
  const [categoriesData, marketsList] = await Promise.all([
    fetchCategories(),
    fetchMarketsOverview("sort_field=default&page=1&page_size=50"),
  ]);

  const cardsData =
    marketsList?.categories == null
      ? []
      : marketsList.categories.map((categoryItem) => {
          const newList =
            marketsList.stats?.items?.filter(
              (item) => item.coin_category_uuid === categoryItem.coin_category_uuid,
            ) ?? [];
          return {
            categoryName: categoryItem.name_fa,
            categorySlug: categoryItem.slug,
            items: newList.slice(0, 4),
          };
        });

  return (
    <section className="w-full py-10 lg:py-12">
      <div className="mx-auto w-full px-4 lg:max-w-[1072px]">
        {/* --------categories------------ */}
        <div className="hide-scroll flex w-full items-stretch gap-x-2 overflow-x-auto lg:gap-x-4">
          <LocaleLink
            path="markets"
            className={`group flex w-[110px] shrink-0 cursor-pointer flex-col items-center gap-4 rounded-2xl border border-transparent px-4 py-6 transition-colors duration-300 hover:border-brand lg:w-auto lg:flex-1 ${activeCategory === "all" ? "bg-brand/10" : ""}`}
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300 group-hover:bg-brand ${activeCategory === "all" ? "bg-brand" : "bg-border"}`}
            >
              <LayoutGrid
                className={`h-5 w-5 transition-colors duration-300 group-hover:text-background ${activeCategory === "all" ? "text-background" : "text-foreground"}`}
              />
            </div>
            <div
              className={`text-xs font-bold transition-colors duration-300 group-hover:text-brand ${activeCategory === "all" ? "text-brand" : "text-foreground"} text-center`}
            >
              همه بازارها
            </div>
          </LocaleLink>
          {categoriesData?.items?.map((item) => {
            return (
              <LocaleLink
                key={item.slug}
                path={`markets?category=${item.slug}`}
                className={`group flex w-[110px] shrink-0 cursor-pointer flex-col items-center gap-4 rounded-2xl border border-transparent px-4 py-6 transition-colors duration-300 hover:border-brand lg:w-auto lg:flex-1 ${activeCategory === item.slug ? "bg-brand/10" : ""}`}
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300 group-hover:bg-brand ${activeCategory === item.slug ? "bg-brand" : "bg-border"}`}
                >
                  <CategoryIcon
                    slug={item.slug}
                    className={`h-5 w-5 transition-colors duration-300 group-hover:text-background ${activeCategory === item.slug ? "text-background" : "text-foreground"}`}
                  />
                </div>
                <div
                  className={`text-xs font-bold transition-colors duration-300 group-hover:text-brand ${activeCategory === item.slug ? "text-brand" : "text-foreground"} text-center`}
                >
                  {item.name_fa}
                </div>
              </LocaleLink>
            );
          })}
        </div>
        {/* -----------info-cards----------------- */}
        <div className="mt-4 flex w-full flex-col flex-wrap gap-y-4 lg:mt-6 lg:flex-row lg:items-stretch lg:gap-x-4 lg:gap-y-6">
          {cardsData?.map((item, index) => (
            <InfoCard
              key={item.categoryName}
              title={item.categoryName}
              list={item.items}
              slug={item.categorySlug}
              isFullWidth={cardsData.length === 3 && index === cardsData.length - 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default MarketsList;

const InfoCard = ({
  title,
  list,
  slug,
  isFullWidth,
}: {
  title: string;
  list: ContentMarketStatsItemOutputDTOV1[];
  slug: string;
  isFullWidth: boolean;
}) => {
  return (
    <div
      className={`w-full ${isFullWidth ? "lg:w-full" : "lg:w-[calc(50%-8px)]"} rounded-3xl bg-primary-foreground p-6 lg:rounded-2xl`}
    >
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-x-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-border">
            <CategoryIcon
              slug={slug}
              className={`h-6 w-6 ${slug === "silver" ? "text-muted-foreground" : "text-brand"}`}
            />
          </div>
          <div className="text-base font-bold text-foreground lg:text-lg">{title}</div>
        </div>
        <LocaleLink path={`markets?category=${slug}`}>
          <Button variant="secondary" className="hidden h-8 w-[108px] text-xs lg:inline-flex">
            مشاهده همه
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </LocaleLink>
      </div>
      <div className="mt-6 w-full">
        {list?.map((item) => (
          <LocaleLink
            path={`markets/${item.currency.code.toLowerCase()}`}
            key={item.currency.code}
            className="flex w-full cursor-pointer items-center justify-between gap-x-4 border-b border-border py-4 last:border-none lg:py-6"
          >
            <div className="text-xs font-bold text-foreground lg:text-sm">
              {item.currency.persian_name}
            </div>
            <div className="flex items-center gap-x-1.5">
              <StatefulText isColorful isPercentage showPlusIcon className="text-xs font-normal">
                {decimalize(item.change_24h).toDP(2).toFixed()}
              </StatefulText>
              <StatefulText className="text-xs font-bold text-foreground lg:text-sm">
                {decimalize(item.price_in_irr).dividedBy(10).toFixed(0)}
              </StatefulText>
              <span className="text-xs font-medium text-muted-foreground">تومان</span>
            </div>
          </LocaleLink>
        ))}
      </div>
      <LocaleLink path={`markets?category=${slug}`} className="mt-6 block lg:hidden">
        <Button variant="secondary" className="w-full">
          مشاهده همه
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </LocaleLink>
    </div>
  );
};
