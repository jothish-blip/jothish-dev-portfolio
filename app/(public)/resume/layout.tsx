import { portfolioMetadata } from "@/lib/portfolioSeo";

export const metadata = portfolioMetadata(
  "/resume", "Jothish Gandham | SOC Analyst L1 & Junior Security Analyst Resume",
  "Review Jothish Gandham’s four SOC labs, certifications and education. See examples of alert triage, Windows and Linux investigations, and download the PDF resume."
);

export default function ResumeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
