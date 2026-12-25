import { fetchSiteContent } from "../_lib/markets-api";
import SafeMarkdown from "../../_components/home-page/SafeMarkdown";
import ToggleTextContent from "../../_components/ToggleTextContent";

const MarketsAboutSection = async () => {
  const longDescription = await fetchSiteContent("markets_long_description");

  return (
    <ToggleTextContent
      classNames={{ section: "bg-primary-foreground" }}
      isLoading={longDescription == null || longDescription.body_html === ""}
    >
      <SafeMarkdown markdown={longDescription.body_html} />
    </ToggleTextContent>
  );
};

export default MarketsAboutSection;
