import { notFound } from "next/navigation";
import { projects } from "@/lib/projects/projectData";
import { courseUrl, courseSlugs, detectionSlugs } from "@/lib/projects/courseRoutes";
import { portfolioMetadata } from "@/lib/portfolioSeo";
import CoursePage from "../../_course/CoursePage";

const parent = projects.find((p) => p.id === "07")!;
export const dynamicParams = false;
export function generateStaticParams() {
  const slug = courseSlugs[Number(parent.id) - 1];
  return detectionSlugs.map((project) => ({ slug, project }));
}
type Props = { params: Promise<{ slug: string; project: string }> };
async function getProject({ params }: Props) {
  const { slug, project } = await params;
  const item = parent.childProjects?.find(
    (p) => courseUrl(p.id) === `/projects/${slug}/${project}`,
  );
  if (!item) notFound();
  return item;
}
export async function generateMetadata(props: Props) {
  const item = await getProject(props);
  return portfolioMetadata(
    courseUrl(item.id),
    item.title + " | Jothish Gandham",
    item.description,
  );
}
export default async function Project(props: Props) {
  return <CoursePage item={await getProject(props)} />;
}
