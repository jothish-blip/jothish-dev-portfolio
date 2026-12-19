import { Fragment, useState } from "react";
import { availableCommands } from "@/lib/terminal/commandHandler";
import s from "./Transcript.module.css";

function renderOutputWithLinks(text: string) {
  const urlRegex =
    /(https?:\/\/[^\s)]+|\/projects\/[a-z0-9-]+(?:\/[a-z0-9-]+)?(?:#lab-\d+)?)/g;
  const parts = text.split(urlRegex);
  return parts.map((part, idx) => {
    if (part.startsWith("/projects/"))
      return (
        <a
          key={idx}
          href={part}
          className="term-accent-text underline [overflow-wrap:anywhere]"
        >
          {part}
        </a>
      );
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="term-accent-text underline underline-offset-4 hover:opacity-80 break-all"
        >
          {part}
        </a>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

const topics = new Set(availableCommands);
function Line({
  line,
  command,
  choose,
}: {
  line: string;
  command: string;
  choose: (value: string) => void;
}) {
  const words = line.trim().split(" · ");
  if (
    (command === "guide" || command === "commands") &&
    words.every((w) => topics.has(w))
  ) {
    return (
      <div className={s.topics}>
        {words.map((word) => (
          <button key={word} onClick={() => choose(word)}>
            {word}
          </button>
        ))}
      </div>
    );
  }
  if (command === "help") {
    const parts = line.trim().split(/\s{2,}/);
    if (parts.length > 1)
      return (
        <div className={s.pair}>
          <code>{parts.shift()}</code>
          <span>{parts.join(" ")}</span>
        </div>
      );
  }
  const project = command === "projects" && line.match(/^\s*(\d{2})\s+(.+)/);
  if (project)
    return (
      <button
        className={s.project}
        onClick={() => choose("project " + project[1])}
      >
        {project[1]} · {project[2]} ↗
      </button>
    );
  if (
    /^[A-Z][A-Z0-9 &(),·+\-/–]{3,}$/.test(line) ||
    ["Network", "Operations", "Systems", "Governance"].includes(line)
  )
    return <h4>{line}</h4>;
  return <p>{renderOutputWithLinks(line)}</p>;
}

export default function Transcript({
  command,
  text,
  choose,
}: {
  command: string;
  text: string;
  choose: (value: string) => void;
}) {
  const [raw, setRaw] = useState(false);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(true);
  const long = text.length > 420 || text.split("\n").length > 7;
  if (!long || command === "banner")
    return <pre className={s.original}>{renderOutputWithLinks(text)}</pre>;
  const lines = text
    .split("\n")
    .map((line) =>
      line
        .trim()
        .replace(/^[┌└│─═]+|[┐┘│─═]+$/g, "")
        .trim(),
    )
    .filter(Boolean);
  const needle = query.trim().toLowerCase();
  const matches = needle
    ? lines.filter((line) => line.toLowerCase().includes(needle))
    : lines;
  return (
    <div className={s.reader}>
      <div className={s.tools}>
        {expanded && !raw && (
          <input
            type="search"
            value={query}
            placeholder="Filter this result…"
            aria-label={"Filter " + command + " result"}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
            }}
          />
        )}
        {expanded && (
          <button onClick={() => setRaw(!raw)}>
            {raw ? "Reading view" : "Raw text"}
          </button>
        )}
        <button aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Collapse" : "Expand"}
        </button>
      </div>
      {expanded &&
        (raw ? (
          <pre className={s.original}>{renderOutputWithLinks(text)}</pre>
        ) : (
          <>
            {needle && (
              <span role="status">{matches.length} matching lines</span>
            )}
            {matches.map((line, i) => (
              <Line
                key={i}
                line={line}
                command={command.toLowerCase()}
                choose={choose}
              />
            ))}
          </>
        ))}
    </div>
  );
}
