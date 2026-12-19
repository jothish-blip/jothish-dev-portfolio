import ThemeInit from "@/components/ThemeInit";
import { portfolioMetadata } from "@/lib/portfolioSeo";
import { independentProjects } from "@/lib/projects/independentProjects";
import Report from "../_lab/Report";
import LabReader from "../_lab/LabReader";

export const metadata = portfolioMetadata(
  "/projects/linux-soc-investigation",
  "Linux Host-Based SOC Investigation | Six Labs by Jothish Gandham",
  "Follow a simulated incident on Ubuntu through six labs, from evidence collection and SSH log analysis to containment and a Tier 1 incident report.",
);

export default function InvestigationCaseStudy() {
  const project = independentProjects.find(
    (item) => item.id === "linux-soc-investigation",
  )!;
  return (
    <>
      <ThemeInit />
      <LabReader
        soc
        reports={project.labs}
        notes={project.labs.map((lab, i) => (
          <Report soc key={lab.code} lab={i} />
        ))}
      />
    </>
  );
}
