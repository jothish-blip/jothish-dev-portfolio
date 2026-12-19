import { getPortfolioControls } from "@/lib/portfolio-config";
import ContactForm from "@/components/sections/Contact";
import PortfolioDetail from "@/components/layout/PortfolioDetail";
import { portfolioMetadata } from "@/lib/portfolioSeo";

export const metadata = portfolioMetadata(
  "/contact",
  "Contact Jothish Gandham | SOC Analyst Opportunities",
  "Contact Jothish Gandham in Guntur, India, about entry-level cybersecurity roles, SOC analyst opportunities or questions about his security labs.",
);

export default async function Contact() {
  const controls = await getPortfolioControls();
  return (
    <PortfolioDetail page="contact" title="Contact Jothish Gandham">
      <p className="mb-8 max-w-2xl text-lg leading-relaxed">
        I’m open to entry-level SOC analyst opportunities. For a role, include
        the location and shift schedule. For a project question, tell me which
        report you’re reading.
      </p>
      {controls.contact_open ? (
        <ContactForm standalone />
      ) : (
        <p>
          {controls.availability_text ||
            "The contact form is temporarily paused."}{" "}
          <a
            className="underline"
            href="https://www.linkedin.com/in/jothish-gandham-5b90b334a/"
          >
            LinkedIn
          </a>
        </p>
      )}
    </PortfolioDetail>
  );
}
