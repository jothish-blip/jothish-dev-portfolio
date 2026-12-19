import { notFound } from "next/navigation";
import Detection from "../_course/Detection";
import CoursePage from "../_course/CoursePage";
import { portfolioMetadata } from "@/lib/portfolioSeo";
import { projects } from "@/lib/projects/projectData";
import { courseSlugs, courseUrl } from "@/lib/projects/courseRoutes";
export const dynamicParams = false;
export function generateStaticParams() {
  return courseSlugs.map((slug) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
async function getProject({ params }: Props) {
  const { slug } = await params;
  const project = projects.find(
    (item) => courseUrl(item.id) === "/projects/" + slug,
  );
  if (!project) notFound();
  return project;
}
export async function generateMetadata(props: Props) {
  const p = await getProject(props);
  return portfolioMetadata(
    courseUrl(p.id),
    p.title + " | Jothish Gandham",
    p.description,
  );
}
export default async function Course(props: Props) {
  const p = await getProject(props);
  return p.id === "07" ? <Detection project={p} /> : <CoursePage item={p} />;
}
