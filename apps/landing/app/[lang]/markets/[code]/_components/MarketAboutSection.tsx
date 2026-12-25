import SafeMarkdown from "@/app/[lang]/_components/home-page/SafeMarkdown";
import ToggleTextContent from "@/app/[lang]/_components/ToggleTextContent";

import { fetchCoinPage } from "../../_lib/markets-api";

interface Props {
  code: string;
}

const MarketAboutSection = async ({ code }: Props) => {
  const pageContent = await fetchCoinPage(code);

  return (
    <ToggleTextContent
      classNames={{ section: "bg-primary-foreground" }}
      isLoading={
        !pageContent?.description || pageContent?.description?.long_description_html === ""
      }
    >
      <SafeMarkdown markdown={pageContent?.description?.long_description_html ?? ""} />
    </ToggleTextContent>
  );
};

export default MarketAboutSection;
