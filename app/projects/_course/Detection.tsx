import Link from "next/link";
import ProjectCover from "@/components/ui/ProjectCover";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import ThemeInit from "@/components/ThemeInit";
import { courseUrl } from "@/lib/projects/courseRoutes";
import type { ProjectData } from "@/lib/projects/types";
import { read } from "./Report";
import s from "../_lab/reader.module.css";
import styles from "./detection.module.css";

export default function Detection({ project }: { project: ProjectData }) {
  // Display the README introduction and project descriptions, excluding its status table.
  const [intro, directory] = read(project.id)
    .split("## Progress")[0]
    .split("## Portfolio Activities");
  const paragraphs = intro
    .split("## Overview")[1]
    .split("---")[0]
    .trim()
    .split(/\n\n+/);
  const entries = directory
    .split(/^### /m)
    .slice(1)
    .map((block) => {
      const [heading, description] = block.trim().split(/\n\n+/);
      const [id, title] = heading.split(" · ");
      const item = project.childProjects?.find((child) => child.id === id);
      if (!item) throw new Error("Missing project " + id);
      return { item, title, description };
    });
  if (entries.length !== project.childProjects?.length)
    throw new Error("Incomplete project directory");
  return (
    <>
      <ThemeInit />
      <main className={s.reader}>
        <header className={s.line}>
          <Link href="/#projects">
            <ArrowLeft size={16} /> Course projects
          </Link>
          <Link href="/">Jothish Gandham</Link>
        </header>
        <div className={s.heading}>
          <span>Course portfolio</span>
          <h1>
            {project.title}
            <span>.</span>
          </h1>
          <div className={styles.overview}>
            {paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>
        <section aria-labelledby="directory" className={styles.directory}>
          <h2 id="directory">Individual projects</h2>
          {entries.map(({ item, title, description }) => (
            <Link
              key={item.id}
              href={courseUrl(item.id)}
              className={styles.entry}
            >
              {item.images?.cover && (
                <span className={styles.cover}><ProjectCover id={item.id} poster={item.images.cover}/></span>
              )}
              <h3>{title}</h3>
              <p>{description}</p>
              <ArrowRight size={21} aria-hidden />
            </Link>
          ))}
        </section>
        <div className={s.source}>
          <a
            href={project.readmeUrl!.replace("/tree/", "/blob/")}
            target="_blank"
            rel="noreferrer"
          >
            Original README on GitHub <ArrowUpRight size={14} />
          </a>
        </div>
      </main>
    </>
  );
}
