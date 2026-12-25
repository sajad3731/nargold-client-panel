import { Coins } from "lucide-react";

import { GoldsIcon, GoldsOutlineIcon } from "@nargold/uikit";

import { LocaleLink } from "@/lib/components/locale-link";

import { fetchCategories } from "../../_lib/markets-api";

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

const MarketCategories = async () => {
  const categoriesData = await fetchCategories();

  return (
    <section className="w-full max-w-[100vw] overflow-hidden bg-background py-10 lg:bg-primary-foreground">
      <div className="mx-auto flex w-full flex-col items-center px-4 lg:max-w-[1072px]">
        <h2 className="text-base font-bold text-foreground">دسته‌بندی‌ها</h2>
        {/* --------categories------------ */}
        <div className="hide-scroll mt-4 flex w-full items-stretch gap-x-2 overflow-x-auto lg:gap-x-4">
          {categoriesData?.items?.map((item) => {
            const Icon = getIcon(item.slug);
            return (
              <LocaleLink
                key={item.slug}
                path={`markets?category=${item.slug}`}
                className="group flex w-[110px] shrink-0 cursor-pointer flex-col items-center gap-4 rounded-2xl border border-transparent px-4 py-6 transition-colors duration-300 hover:border-brand lg:w-auto lg:flex-1"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-border transition-colors duration-300 group-hover:bg-brand">
                  <Icon className="h-5 w-5 text-foreground transition-colors duration-300 group-hover:text-background" />
                </div>
                <div className="text-center text-xs font-bold text-foreground transition-colors duration-300 group-hover:text-brand">
                  {item.name_fa}
                </div>
              </LocaleLink>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default MarketCategories;
