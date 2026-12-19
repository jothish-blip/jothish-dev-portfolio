import ThemeInit from "@/components/ThemeInit";
import { portfolioMetadata } from "@/lib/portfolioSeo";
import { independentProjects } from "@/lib/projects/independentProjects";
import Report from "../_lab/Report";
import LabReader from "../_lab/LabReader";

export const metadata = portfolioMetadata(
  "/projects/linux-server-hardening",
  "Linux Server Hardening | Seven Ubuntu Labs by Jothish Gandham",
  "Follow an Ubuntu server build from VirtualBox setup to verified recovery. Explore the 2D reports or interactive 3D models with original lab screenshots and results.",
);

export default function HardeningCaseStudy() {
  const project = independentProjects.find(
    (item) => item.id === "linux-server-hardening",
  )!;
  return (
    <>
      <ThemeInit />
      <LabReader
        reports={project.labs}
        notes={project.labs.map((lab, i) => (
          <Report key={lab.code} lab={i} />
        ))}
      />
    </>
  );
}
