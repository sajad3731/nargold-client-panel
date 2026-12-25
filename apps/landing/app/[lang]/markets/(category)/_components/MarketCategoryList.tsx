import { Coins, LayoutGrid } from "lucide-react";

import { GoldsIcon, GoldsOutlineIcon } from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import StatefulText from "@/app/[lang]/_components/stateful-text";
import { LocaleLink } from "@/lib/components/locale-link";

import { fetchCategories, fetchMarketsOverview } from "../../_lib/markets-api";

interface Props {
  activeCategory: string;
}

const getIcon = (slug: string) => {
  switch (slug) {
    case "gold":
      return GoldsIcon;

    case "silver":
      return GoldsOutlineIcon;

    default:
      return Coins;
  }
};

const tableHeader = [
  {
    id: "1",
    title: "عنوان",
  },
  {
    id: "2",
    title: "قیمت زنده",
  },
  {
    id: "3",
    title: "کمترین",
  },
  {
    id: "4",
    title: "بیشترین",
  },
  {
    id: "5",
    title: "تغییرات امروز",
  },
];

const MarketCategoryList = async ({ activeCategory }: Props) => {
  const [categoriesData, marketsList] = await Promise.all([
    fetchCategories(),
    fetchMarketsOverview(`category=${activeCategory}&sort_field=default&page=1&page_size=20`),
  ]);

  const tableData = marketsList?.stats?.items ?? [];

  return (
    <section className="w-full bg-primary-foreground py-10 lg:py-12">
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
            const Icon = getIcon(item.slug);
            return (
              <LocaleLink
                key={item.slug}
                path={`markets?category=${item.slug}`}
                className={`group flex w-[110px] shrink-0 cursor-pointer flex-col items-center gap-4 rounded-2xl border border-transparent px-4 py-6 transition-colors duration-300 hover:border-brand lg:w-auto lg:flex-1 ${activeCategory === item.slug ? "bg-brand/10" : ""}`}
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300 group-hover:bg-brand ${activeCategory === item.slug ? "bg-brand" : "bg-border"}`}
                >
                  <Icon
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
        {/* -----------table----------------- */}
        <div className="mt-6 w-full rounded-3xl bg-background px-6 py-4 lg:p-6">
          <div className="hidden w-full items-center gap-x-2 lg:flex">
            {tableHeader.map((item, index) => (
              <div
                key={item.id}
                className={`flex-1 text-sm font-medium text-muted-foreground ${index === 0 ? "text-right" : "text-center"}`}
              >
                {item.title}
              </div>
            ))}
          </div>
          <div className="w-full">
            {tableData.map((item) => (
              <div
                key={item.currency.code}
                className="flex w-full items-center gap-x-2 border-b border-border py-6 last:border-none lg:py-8"
              >
                <div className="flex flex-1 items-center gap-x-2">
                  <div className="h-6 w-6 rounded-full bg-muted" />
                  <div className="text-xs font-bold text-foreground">
                    {item.currency.persian_name}
                  </div>
                </div>

                <div className="flex flex-1 items-center justify-end gap-x-1 lg:justify-center">
                  <StatefulText className="text-sm font-medium text-foreground">
                    {decimalize(item.price_in_irr).dividedBy(10).toFixed()}
                  </StatefulText>
                  <div className="text-sm font-medium text-foreground">تومان</div>
                </div>

                <div className="hidden flex-1 items-center justify-center gap-x-1 lg:flex">
                  <StatefulText className="text-sm font-medium text-foreground">
                    {decimalize(item.low_24h).dividedBy(10).toFixed()}
                  </StatefulText>
                  <div className="text-sm font-medium text-foreground">تومان</div>
                </div>

                <div className="hidden flex-1 items-center justify-center gap-x-1 lg:flex">
                  <StatefulText className="text-sm font-medium text-foreground">
                    {decimalize(item.high_24h).dividedBy(10).toFixed()}
                  </StatefulText>
                  <div className="text-sm font-medium text-foreground">تومان</div>
                </div>

                <div className="hidden flex-1 items-center justify-center lg:flex">
                  <StatefulText isColorful isPercentage showPlusIcon className="text-sm font-bold">
                    {decimalize(item.change_24h).toDP(2).toFixed()}
                  </StatefulText>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MarketCategoryList;
