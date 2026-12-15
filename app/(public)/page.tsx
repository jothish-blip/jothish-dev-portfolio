import PortfolioSPA from "@/components/layout/PortfolioSPA";
import { homeTitle, portfolioMetadata } from "@/lib/portfolioSeo";

export const metadata = portfolioMetadata(
  "/", homeTitle,
  "Explore Jothish Gandham’s cybersecurity labs, from SIEM monitoring in Splunk and Wazuh to phishing investigations, alert triage and incident response."
);

export default function Home() {
  return <PortfolioSPA />;
}
