import { fetchSiteContent } from "../../markets/_lib/markets-api";
import ToggleTextContent from "../ToggleTextContent";
import SafeMarkdown from "./SafeMarkdown";

const About = async () => {
  const data = await fetchSiteContent("home_long_description");

  return (
    <div id="about" className="scroll-mt-28 lg:scroll-mt-36">
      <ToggleTextContent>
        <SafeMarkdown markdown={data.body_html} />
      </ToggleTextContent>
    </div>
  );
};

export default About;
