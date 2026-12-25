import SafeMarkdown from "@/app/[lang]/_components/home-page/SafeMarkdown";
import ToggleTextContent from "@/app/[lang]/_components/ToggleTextContent";

import { fetchCategoryDetail } from "../../_lib/markets-api";

interface Props {
  category: string;
}

const MarketCategoryAboutSection = async ({ category }: Props) => {
  const categoryInfo = await fetchCategoryDetail(category);

  return (
    <ToggleTextContent
      classNames={{ section: "bg-primary-foreground" }}
      isLoading={categoryInfo && categoryInfo.long_description_html !== "" ? false : true}
    >
      <SafeMarkdown markdown={categoryInfo?.long_description_html ?? ""} />
    </ToggleTextContent>
  );
};

export default MarketCategoryAboutSection;
