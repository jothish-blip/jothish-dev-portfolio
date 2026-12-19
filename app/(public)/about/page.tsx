import { Journey, Portrait } from "@/components/sections/about/Journey";
import Link from "next/link";
import PortfolioDetail from "@/components/layout/PortfolioDetail";
import { googleSpecializations } from "@/components/sections/about/data";
import { portfolioMetadata } from "@/lib/portfolioSeo";

export const metadata = portfolioMetadata(
  "/about",
  "About Jothish Gandham | Jothish Guru Karthikeya Reddy",
  "Meet Jothish Gandham, a cybersecurity and forensics student at Sandip University. Explore his SOC investigations, Google credentials and career interests.",
);

export default function About() {
  return (
    <PortfolioDetail page="about" title="About Jothish Gandham">
      <div className="grid items-start gap-8 sm:grid-cols-[1fr_30%]">
        <div className="space-y-5 leading-7">
          <p className="text-xl leading-relaxed">
            I’m Gandham Jothish Guru Karthikeya Reddy. I publish my
            cybersecurity work as Jothish Gandham.
          </p>
          <p>
            I’m from Guntur, Andhra Pradesh, and I study computer science with a
            focus on cybersecurity and forensics at Sandip University in Nashik.
          </p>
          <p>
            What interests me most about security operations is deciding when an
            alert needs a second look. In a simulated phishing investigation, I
            reviewed a suspicious attachment, documented my findings in ticket
            A-2703 and escalated the case to a Tier 2 analyst.
          </p>
          <p>
            I’m open to entry-level SOC analyst and junior security analyst
            opportunities.
          </p>
        </div>
        <div className="mx-auto max-w-64 row-start-1 sm:col-start-2">
          <Portrait />
        </div>
      </div>
      <div className="mt-12 grid gap-10 border-t border-[var(--border)] pt-10 md:grid-cols-2">
        <Journey />
        <div>
          <h2 className="mb-4 text-2xl font-medium tracking-tight">
            Google credentials
          </h2>
          {googleSpecializations.map(({ slug, title }) => (
            <Link
              key={slug}
              href={"/certificates/" + slug}
              className="flex justify-between gap-4 border-t border-[var(--border)] py-4 hover:underline"
            >
              {title}
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </div>
    </PortfolioDetail>
  );
}
