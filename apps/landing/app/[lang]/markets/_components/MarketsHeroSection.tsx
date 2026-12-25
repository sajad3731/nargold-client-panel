import { ChevronLeft } from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@nargold/uikit";

import { LocaleLink } from "@/lib/components/locale-link";

import { fetchMarketStats, fetchSiteContent } from "../_lib/markets-api";
import SafeMarkdown from "../../_components/home-page/SafeMarkdown";
import HeroSectionComponent from "./HeroSectionComponent";

const MarketsHeroSection = async () => {
  const [marketStats, description] = await Promise.all([
    fetchMarketStats(
      "currency_types=GOLD18&currency_types=GOLD24&currency_types=SILVER999&currency_types=USDT&quote_currency=IRR&sort_field=default&page=1&page_size=4",
    ),
    fetchSiteContent("market_description"),
  ]);

  return (
    <HeroSectionComponent
      breadcrumb={
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <LocaleLink className="text-xs text-foreground" path="">
                  پلتفرم طلای آنلاین نارگلد
                </LocaleLink>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              <ChevronLeft className="mx-1 h-4 w-4 text-foreground" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage className="text-xs text-muted-foreground">بازارها</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      }
      h1={
        <h1 className="mt-6 text-lg font-bold text-foreground lg:mt-4 lg:text-3xl">
          قیمت لحظه‌ای{" "}
          <span className="bg-linear-to-r from-amber-500 to-brand bg-clip-text text-transparent">
            طلا،
          </span>{" "}
          <span className="bg-linear-to-r from-stone-400 to-stone-800 bg-clip-text text-transparent dark:from-stone-200 dark:to-stone-500">
            نقره و سکه
          </span>
        </h1>
      }
      description={<SafeMarkdown markdown={description.body_html ?? ""} />}
      marketStats={marketStats}
    />
  );
};

export default MarketsHeroSection;
