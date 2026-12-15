import { homeTitle, origin } from "@/lib/portfolioSeo";

export default function HomePageJsonLd() {
  const page = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": origin + "/#webpage",
    url: origin + "/",
    name: homeTitle,
    isPartOf: { "@id": origin + "/#website" },
    about: { "@id": origin + "/#person" },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(page) }} />;
}
