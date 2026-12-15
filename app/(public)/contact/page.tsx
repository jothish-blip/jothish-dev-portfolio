import Link from "next/link";
import PortfolioDetail from "@/components/layout/PortfolioDetail";
import { portfolioMetadata } from "@/lib/portfolioSeo";

export const metadata = portfolioMetadata(
  "/contact", "Contact Jothish Gandham | SOC Analyst Opportunities",
  "Contact Jothish Gandham in Guntur, India, about entry-level cybersecurity roles, SOC analyst opportunities or questions about his security labs."
);

export default function Contact() {
  return (
    <PortfolioDetail page="contact" title="Contact Jothish Gandham">
      <div className="rounded-2xl bg-gradient-to-br from-slate-950 to-indigo-900 p-6 text-white sm:p-10">
        <p className="font-mono text-xs uppercase tracking-widest text-emerald-200">Guntur, Andhra Pradesh, India</p>
        <h2 className="mt-6 text-2xl font-semibold tracking-tight">Open to SOC analyst opportunities</h2>
        <p className="my-5 max-w-xl leading-7 text-indigo-100">
          For entry-level cybersecurity roles, email me with the team, location and shift schedule. For questions about a lab, include the project name so I can point you to the relevant work.
        </p>
        <a href="mailto:jothishgandham2@gmail.com" className="break-words text-lg font-medium underline underline-offset-4 sm:text-2xl">jothishgandham2@gmail.com</a>
      </div>
      <div className="mt-7 flex flex-wrap gap-6 font-medium">
        <Link className="hover:underline" href="/#contact">Portfolio contact form ↗</Link>
        <a className="hover:underline" href="https://www.linkedin.com/in/jothish-gandham-5b90b334a/">LinkedIn ↗</a>
        <a className="hover:underline" href="https://github.com/jothish-blip">GitHub ↗</a>
      </div>
    </PortfolioDetail>
  );
}
