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

import HeroSectionComponent from "../../_components/HeroSectionComponent";
import { fetchCategoryDetail } from "../../_lib/markets-api";

interface Props {
  category: string;
}

const MarketCategoryHeroSection = async ({ category }: Props) => {
  const categoryInfo = await fetchCategoryDetail(category);

  return (
    <HeroSectionComponent
      breadcrumb={
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <LocaleLink className="text-xs text-white" path="">
                  پلتفرم طلای آنلاین نارگلد
                </LocaleLink>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              <ChevronLeft className="mx-1 h-4 w-4 text-white" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <LocaleLink className="text-xs text-white" path="markets">
                  بازارها
                </LocaleLink>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              <ChevronLeft className="mx-1 h-4 w-4 text-white" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage className="text-xs text-muted-foreground">
                {categoryInfo?.name_fa ?? category}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      }
      h1={
        <h1 className="mt-6 text-lg font-bold text-foreground lg:mt-4 lg:text-3xl">
          قیمت لحظه‌ای {categoryInfo?.name_fa}
        </h1>
      }
      description={categoryInfo?.short_description ?? ""}
    />
  );
};

export default MarketCategoryHeroSection;
