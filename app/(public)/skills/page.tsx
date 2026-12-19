import SkillOrbit3D from "@/components/ui/SkillOrbit3D";
import {courseUrl} from "@/lib/projects/courseRoutes";
import PortfolioDetail from "@/components/layout/PortfolioDetail";
import { skillDomains } from "@/components/sections/skills/data";
import { projects } from "@/lib/projects/projectData";
import { portfolioMetadata } from "@/lib/portfolioSeo";

export const metadata = portfolioMetadata(
  "/skills", "SOC Analyst Skills & Cybersecurity Labs | Jothish Gandham",
  "Explore Jothish Gandham’s technical skills in SIEM monitoring, network analysis, Linux, Python and digital forensics, with links to practical lab work."
);

const examples: Record<string, string> = {
  "domain-soc": "07", "domain-network": "03", "domain-os": "04",
  "domain-prog": "08", "domain-fundamentals": "02", "domain-dfir": "07", "domain-tools": "05",
};

export default function Skills() {
  return (
    <PortfolioDetail page="skills" title="SOC analyst skills">
      <p className="mb-10 max-w-2xl text-lg leading-relaxed">
        In my cybersecurity labs, I use Splunk and Wazuh to investigate alerts, compare network traffic with endpoint logs and document what happened. Each area below links to a sample of my work.
      </p>
      <SkillOrbit3D />
      {skillDomains.map(({ id, title, icon: Icon, technologies, coreSkills }) => {
        const example = projects.find(project => project.id === examples[id]);
        return (
          <section key={id} className="grid gap-5 border-t border-[var(--border)] py-8 sm:grid-cols-[2fr_3fr]">
            <h2 className="flex items-start gap-3 text-xl font-semibold tracking-tight">
              <Icon size={23} className="mt-1 shrink-0 text-indigo-700 dark:text-indigo-300" />{title}
            </h2>
            <div>
              <p className="leading-7">{coreSkills.join(" · ")}</p>
              <ul className="my-4 flex flex-wrap gap-2">
                {technologies.map(({ name, status }) => (
                  <li key={name} className="rounded-md bg-surface px-3 py-2 font-mono text-xs">{name}{status && " · " + status}</li>
                ))}
              </ul>
              {example?.githubUrl && <a className="text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300" href={courseUrl(example.id)}>
                {example.title} ↗
              </a>}
            </div>
          </section>
        );
      })}
    </PortfolioDetail>
  );
}
