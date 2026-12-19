import { courseUrl } from "@/lib/projects/courseRoutes";
import { readFileSync } from "node:fs";
import path from "node:path";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Capture } from "../_lab/ReportMedia";
import s from "../_lab/reader.module.css";

export function read(id: string) {
  return readFileSync(
    path.join(process.cwd(), "app/projects/_course/reports", id + ".md"),
    "utf8",
  ).replace(/\r/g, "");
}

// Normalize the repository's two screenshot formats without enabling raw HTML.
export function courseReport(id: string, index: number) {
  const src = read(id);
  const gallery: [string, string][] = [];
  const text = src
    .replace(
      /<img\s+src="(?:\.\/)?images\/([^"]+)"([^>]*)>/g,
      (_, file: string, attrs: string) => {
        const caption =
          attrs.match(/alt="([^"]+)"/)?.[1] ??
          file.slice(3, -4).replaceAll("-", " ");
        return "\n\n![" + caption + "](images/" + file + ")\n\n";
      },
    )
    .replace(/<\/?(?:div|p|em)(?: align="center")?>/g, "")
    .replace(/<\/?code>/g, "`")
    .replace(/<br\s*\/?>/gi, "\u2028");
  for (const match of text.matchAll(/!\[([^\]]*)\]\(images\/([^)]+)\)/g))
    gallery.push([match[2], match[1]]);
  const sub = ["07.1", "07.5", "07.6", "07.7", "08"].includes(id);
  const body = text.replace(/^# [^\n]+\n/, "").trim();
  const parts = body.split(sub ? /^(?=#{1,2} )/m : /^(?=# )/m).map((part) => {
    const heading = part.match(/^#{1,2} (.+)\n/);
    return {
      title: heading
        ? heading[1].replace(/^\d+\. /, "").replaceAll("`", "")
        : "Overview",
      body: heading ? part.slice(heading[0].length) : part,
    };
  });
  const notes = (
    <div key={id} className={s.report}>
      {parts.map(({ title, body }, i) => (
        <section key={i} id={"report-" + (i + 1)} tabIndex={-1}>
          <h3>
            <span>{String(i + 1).padStart(2, "0")}</span>
            {title}
          </h3>
          <Markdown
            skipHtml
            remarkPlugins={[remarkGfm]}
            components={{
              hr: () => null,
              h2: ({ children }) => <h4>{children}</h4>,
              h3: ({ children }) => <h5>{children}</h5>,
              table: ({ children }) => (
                <div className={s.tableWrap}>
                  <table>{children}</table>
                </div>
              ),
              img: ({ src }) => {
                const pos = gallery.findIndex(
                  ([file]) => src === "images/" + file,
                );
                if (pos < 0) throw Error("Unknown screenshot " + src);
                const [file, caption] = gallery[pos];
                return (
                  <Capture
                    position={pos}
                    caption={caption}
                    src={`/course-projects/${id.slice(0, 2)}/lab-0${index + 1}/${file}`}
                  />
                );
              },
              a: ({ href, children }) => {
                const project = href?.match(/\/07\.([1-7])/);
                return project ? (
                  <a
                    className={s.fileButton}
                    href={courseUrl("07." + project[1])}
                  >
                    {children}
                  </a>
                ) : (
                  <>{children}</>
                );
              },
            }}
          >
            {body}
          </Markdown>
        </section>
      ))}
    </div>
  );
  return { notes, gallery, titles: parts.map(({ title }) => title) };
}
