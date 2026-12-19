import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Command, Search, X } from "lucide-react";
import { availableCommands, state } from "@/lib/terminal/commandHandler";
import { courseUrl } from "@/lib/projects/courseRoutes";
import { projects } from "@/lib/projects/projectData";
import {
  independentProjects,
  flagshipLabUrl,
} from "@/lib/projects/independentProjects";
import s from "./TerminalPalette.module.css";
const pages = [
  ...projects.flatMap((p) =>
    [p, ...(p.childProjects ?? [])].map((item) => ({
      title: item.title,
      path: courseUrl(item.id),
    })),
  ),
  ...independentProjects.flatMap((p) => [
    { title: p.title, path: p.caseStudy! },
    ...p.labs.map((item) => ({
      title: item.title,
      path: flagshipLabUrl(item),
    })),
  ]),
];
const modes = ["Projects", "Commands", "History"] as const;
export type Mode = (typeof modes)[number];
export default function TerminalPalette({
  initial,
  close,
  fill,
}: {
  initial: Mode;
  close: () => void;
  fill: (value: string) => void;
}) {
  const [mode, set] = useState<Mode>(initial);
  const [query, search] = useState("");
  const [selected, choose] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const items = (
    mode === "Projects"
      ? pages
      : Array.from(
          new Set(
            mode === "History"
              ? [...state.cmdHistory].reverse()
              : availableCommands,
          ),
        ).map((title) => ({ title, path: "" }))
  ).filter((i) =>
    (i.title + " " + i.path).toLowerCase().includes(query.toLowerCase()),
  );
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    input.current?.focus();
    return () => el.close();
  }, []);
  useEffect(() => {
    list.current?.children[selected]?.scrollIntoView({ block: "nearest" });
  }, [selected, query, mode]);
  return (
    <dialog
      ref={dialog}
      className={s.palette}
      aria-label="Terminal palette"
      onCancel={close}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === dialog.current) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          choose(
            (selected + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
              (items.length || 1),
          );
          input.current?.focus();
        }
        if (e.key === "Enter" && e.target === input.current) {
          e.preventDefault();
          (list.current?.children[selected] as HTMLElement)?.click();
        }
      }}
    >
      <div>
        <header>
          {modes.map((label) => (
            <button
              key={label}
              aria-pressed={mode === label}
              type="button"
              onClick={() => {
                set(label);
                search("");
                choose(0);
                input.current?.focus();
              }}
            >
              {label}
            </button>
          ))}
          <button type="button" aria-label="Close palette" onClick={close}>
            <X size={18} />
          </button>
        </header>
        <label>
          <Search size={18} />
          <input
            ref={input}
            aria-label="Search terminal"
            autoComplete="off"
            value={query}
            placeholder={"Search " + mode.toLowerCase()}
            onChange={(e) => {
              search(e.target.value);
              choose(0);
            }}
          />
        </label>
        <div className={s.list} ref={list}>
          {items.map(({ title, path }, i) =>
            path ? (
              <a key={path} data-current={selected === i} href={path}>
                <ArrowUpRight size={16} />
                {title}
              </a>
            ) : (
              <button
                key={title}
                type="button"
                data-current={selected === i}
                onClick={() => fill(title)}
              >
                <Command size={14} />
                {title}
              </button>
            ),
          )}
          {!items.length && (
            <p>
              {mode === "History" && !query
                ? "Commands from this session will appear here."
                : "No matching results."}
            </p>
          )}
        </div>
        <footer>
          ↑ ↓ Navigate · Enter {mode === "Projects" ? "open" : "insert"} · Esc
          close
        </footer>
      </div>
    </dialog>
  );
}
