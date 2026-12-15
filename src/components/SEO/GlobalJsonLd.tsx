import { origin } from "@/lib/portfolioSeo";

export default function GlobalJsonLd() {
  const identity = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": origin + "/#person",
        name: "Jothish Gandham",
        alternateName: ["Jothish", "Gandham Jothish", "Jothish Guru Karthikeya Reddy", "Gandham Jothish Guru Karthikeya Reddy"],
        url: origin + "/about",
        image: origin + "/images/profile.jpeg",
        affiliation: { "@type": "CollegeOrUniversity", name: "Sandip University" },
        knowsAbout: ["Security operations", "Alert triage", "SIEM", "Incident response", "Network security"],
        sameAs: ["https://github.com/jothish-blip", "https://www.linkedin.com/in/jothish-gandham-5b90b334a/"],
      },
      {
        "@type": "WebSite",
        "@id": origin + "/#website",
        name: "Jothish Gandham",
        url: origin + "/",
        publisher: { "@id": origin + "/#person" },
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(identity) }} />;
}
