import ThemeInit from "@/components/ThemeInit";
import type { ChildProjectData, ProjectData } from "@/lib/projects/types";
import { courseUrl } from "@/lib/projects/courseRoutes";
import LabReader from "../_lab/LabReader";
import { courseReport } from "./Report";
import { summaries, models } from "./data";

export default function CoursePage({
  item,
}: {
  item: ProjectData | ChildProjectData;
}) {
  const [id, number] = item.id.split(".");
  const index = number ? Number(number) - 1 : 0;
  const report = courseReport(item.id, index);
  const scenes =
    id === "03" ? models[id] : { scenes: [], captions: [], stops: [] };
  return (
    <>
      <ThemeInit />
      <LabReader
        course={{
          ...scenes,
          id: item.id,
          title: item.title,
          description: item.description,
          parent: number
            ? { title: "Detection & Response", url: courseUrl(id) }
            : undefined,
          chapters: [summaries[id][index]],
          offset: index + 1,
          evidence: [report.gallery],
          contents: [report.titles],
        }}
        reports={[
          {
            code: item.id,
            title: item.title,
            focus: item.description,
            url: item.readmeUrl!.replace("/tree/", "/blob/"),
          },
        ]}
        notes={[report.notes]}
      />
    </>
  );
}
