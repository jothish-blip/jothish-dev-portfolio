import { readFileSync } from "node:fs";
import path from "node:path";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { evidence } from "../linux-server-hardening/evidence";
import { evidence as socImages } from "../linux-soc-investigation/evidence";
import { Capture, FilePreview, IncidentLink } from "./ReportMedia";
import s from "./reader.module.css";

// Only read the reviewed snapshots that ship with this build.
const dir = path.join(
  process.cwd(),
  "app/projects/linux-server-hardening/reports",
);
const files = new Map(
  [
    "scripts/system-health-check.sh",
    "scripts/log-analysis.sh",
    "scripts/backup-configs.sh",
    "configurations/cron-backup-job",
  ].map(
    (file) =>
      [
        "../" + file,
        readFileSync(path.join(dir, file + ".txt"), "utf8"),
      ] as const,
  ),
);

const socDir = path.join(
  process.cwd(),
  "app/projects/linux-soc-investigation/reports",
);
const socFiles = [
  "labs/lab-01-evidence-collection.md",
  "labs/lab-02-controlled-events.md",
  "labs/lab-03-authentication-analysis.md",
  "labs/lab-04-log-text-processing.md",
  "labs/lab-05-host-network-investigation.md",
  "labs/lab-06-incident-reporting.md",
];
const socScript = readFileSync(
  path.join(socDir, "scripts/soc-log-triage.sh.txt"),
  "utf8",
);
export default function Report({
  lab,
  soc = false,
}: {
  lab: number;
  soc?: boolean;
}) {
  const source = readFileSync(
    soc ? path.join(socDir, socFiles[lab]) : path.join(dir, `lab-0${lab}.md`),
    "utf8",
  );
  const gallery = (soc ? socImages : evidence)[lab];
  const folder = `lab-0${soc ? lab + 1 : lab}`;
  const sections = source.split(/^## \d+\. /m).slice(1);
  if (soc && (lab === 0 || lab === 5)) {
    const extra = readFileSync(
      path.join(
        socDir,
        lab === 0 ? "README.md" : "reports/soc-l1-incident-report.md",
      ),
      "utf8",
    );
    sections.push(
      (lab === 0 ? "Project guide" : "Incident report") +
        "\n" +
        extra.replace(/^# .+$/m, "").replace(/^## /gm, "### "),
    );
  }
  return (
    <div className={s.report}>
      {sections.map((section, index) => {
        const [heading, ...lines] = section.split("\n");
        return (
          <section key={heading} id={`report-${index + 1}`} tabIndex={-1}>
            <h3>
              <span>{String(index + 1).padStart(2, "0")}</span>
              {heading}
            </h3>
            <Markdown
              skipHtml
              remarkPlugins={[remarkGfm]}
              components={{
                hr: () => null,
                h3: ({ children }) => <h4>{children}</h4>,
                h4: ({ children }) => <h5>{children}</h5>,
                table: ({ children }) => (
                  <div className={s.tableWrap}>
                    <table>{children}</table>
                  </div>
                ),
                img: ({ src }) => {
                  const position = gallery.findIndex(
                    ([name]) => src === `../evidence/${folder}/${name}`,
                  );
                  if (position < 0)
                    throw new Error("Missing lab capture " + src);
                  return (
                    <Capture
                      src={`/independent-projects/${soc ? "linux-soc-investigation" : "linux-server-hardening"}/${folder}/${gallery[position][0]}`}
                      caption={gallery[position][1]}
                      position={position}
                    />
                  );
                },
                a: ({ href, children }) => {
                  if (soc && href === "../reports/soc-l1-incident-report.md")
                    return <IncidentLink />;
                  if (soc && href?.startsWith("./labs/lab-"))
                    return (
                      <a
                        className={s.fileButton}
                        href={"#" + href.slice(7, 13)}
                      >
                        {children}
                      </a>
                    );
                  const file = soc
                    ? href === "../scripts/soc-log-triage.sh"
                      ? socScript
                      : null
                    : files.get(href ?? "");
                  if (!file) return <>{children}</>;
                  return (
                    <FilePreview name={href!.split("/").pop()!} text={file} />
                  );
                },
              }}
            >
              {lines.join("\n")}
            </Markdown>
          </section>
        );
      })}
    </div>
  );
}
