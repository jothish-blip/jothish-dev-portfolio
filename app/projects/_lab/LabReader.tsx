"use client";

import {
  useCallback,
  useSyncExternalStore,
  useImperativeHandle,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ScanLine,
  BookOpen,
  Box,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Plus,
  Minus,
  RotateCcw,
  RefreshCw,
  Maximize,
  Minimize,
  X,
} from "lucide-react";
import type { IndependentLabItem } from "@/lib/projects/independentProjects";
import * as server from "../linux-server-hardening/chapters";
import * as investigation from "../linux-soc-investigation/chapters";
import { evidence as serverImages } from "../linux-server-hardening/evidence";
import { evidence as socImages } from "../linux-soc-investigation/evidence";
import { stops as serverStops } from "../linux-server-hardening/inspection";
import { stops as socStops } from "../linux-soc-investigation/inspection";
const builds = {
  server: {
    ...server,
    evidence: serverImages,
    stops: serverStops,
    offset: 0,
    id: "linux-server-hardening",
  },
  soc: {
    ...investigation,
    evidence: socImages,
    stops: socStops,
    offset: 1,
    id: "linux-soc-investigation",
  },
};
type Course = {
  parent?: { title: string; url: string };
  id: string;
  title: string;
  description: string;
  contents: string[][];
  offset: number;
  chapters: {
    label: string;
    title: string;
    intro: string;
    color: string;
    focus: number;
    icon?: typeof BookOpen;
  }[];
  evidence: [string, string][][];
  stops: typeof serverStops;
  scenes: string[];
  captions: string[][];
};
type Build = (typeof builds)[keyof typeof builds] | Course;
function assets(build: Build) {
  return (
    ("contents" in build ? "/course-projects/" : "/independent-projects/") +
    build.id.split(".")[0]
  );
}

import { OpenCapture } from "./ReportMedia";

import s from "./reader.module.css";

type Viewer = ReturnType<typeof import("./viewer").createViewer>;

function LabModel({
  build,
  active,
  select,
  onUnavailable,
  openShot,
}: {
  build: Build;
  onUnavailable: () => void;
  openShot: (index: number) => void;
  active: number;
  select: (i: number) => void;
}) {
  const { chapters, scenes, captions, stops, offset } = build;
  const pins = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState<{ lab: number; index: number } | null>(
    null,
  );
  const [blueprint, setBlueprint] = useState(false);
  if (focus && focus.lab !== active) setFocus(null);
  const focused = focus?.lab === active ? stops[active][focus.index] : null;
  const stage = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const caption = useRef<HTMLSpanElement>(null);
  const [expanded, setExpanded] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [viewer, setViewer] = useState<Viewer | null>(null);

  useEffect(() => {
    const target = canvas.current!;
    function fullscreen() {
      setExpanded(document.fullscreenElement === stage.current);
    }
    document.addEventListener("fullscreenchange", fullscreen);
    let disposed = false;
    let instance: Viewer | undefined;
    function lost() {
      if (!disposed) onUnavailable();
    }
    target.addEventListener("webglcontextlost", lost);
    import("./viewer")
      .then(({ createViewer }) => {
        if (disposed) return;
        instance = createViewer(
          target,
          (t) => {
            const control = slider.current;
            if (!control || !caption.current) return;
            const text =
              captions[Number(control.dataset.lab)][
                t < 0.32 ? 0 : t < 0.76 ? 1 : 2
              ];
            if (caption.current.textContent !== text)
              caption.current.textContent = text;
            control.value = String(Math.round(t * 100));
            control.style.setProperty("--at", control.value + "%");
            control.setAttribute("aria-valuetext", text);
          },
          pins.current!,
          stops,
          build.id,
        );
        setViewer(instance);
      })
      .catch(lost);
    return () => {
      disposed = true;
      document.removeEventListener("fullscreenchange", fullscreen);
      target.removeEventListener("webglcontextlost", lost);
      instance?.dispose();
    };
  }, [onUnavailable, stops, captions, build.id]);
  useEffect(() => {
    try {
      viewer?.show(active, chapters[active].color);
    } catch {
      onUnavailable();
    }
  }, [viewer, active, onUnavailable, chapters]);
  const ready = !!viewer;
  function inspect(index: number) {
    setFocus({ lab: active, index });
    viewer?.inspect(index);
  }
  function reset() {
    setFocus(null);
    viewer?.reset();
  }
  function changeLab(i: number) {
    setFocus(null);
    select(i);
  }

  return (
    <div ref={stage} className={s.stage}>
      <div className={s.toolbar}>
        <span>
          0{active + offset} &nbsp; / &nbsp; {scenes[active]}
        </span>
        {ready && (
          <div>
            <button
              aria-label="Blueprint view"
              title="Blueprint view"
              aria-pressed={blueprint}
              onClick={() => {
                viewer.setBlueprint(!blueprint);
                setBlueprint(!blueprint);
              }}
            >
              <ScanLine size={17} />
              <span>Blueprint</span>
            </button>
            <button aria-label="Zoom out" onClick={() => viewer.zoom(-0.25)}>
              <Minus size={17} />
            </button>
            <button aria-label="Zoom in" onClick={() => viewer.zoom(0.25)}>
              <Plus size={17} />
            </button>
            {document.fullscreenEnabled && (
              <button
                aria-label={expanded ? "Exit full screen" : "Full screen"}
                onClick={() =>
                  expanded
                    ? document.exitFullscreen()
                    : stage.current?.requestFullscreen()
                }
              >
                {expanded ? <Minimize size={16} /> : <Maximize size={16} />}
              </button>
            )}
          </div>
        )}
      </div>
      <div className={s.viewport}>
        {!ready && (
          <Image
            src={`${assets(build)}/model-${active}.webp`}
            alt={scenes[active]}
            fill
            unoptimized
            style={{ objectFit: "contain" }}
          />
        )}
        <canvas
          ref={canvas}
          role="img"
          aria-label={
            scenes[active] +
            ". Drag to orbit or use the left and right arrow keys."
          }
          tabIndex={ready ? 0 : -1}
          aria-hidden={!ready}
          style={{ visibility: ready ? "visible" : "hidden" }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              viewer?.rotate(e.key === "ArrowRight" ? 0.23 : -0.23);
            }
          }}
        />
        <div className={s.pins} data-focused={!!focused} ref={pins}>
          {stops[active].map((stop, i) => (
            <button
              key={stop.title}
              title={stop.title}
              aria-label={"Inspect " + stop.title}
              onClick={() => inspect(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <div className={s.playback}>
        {focused && focus && (
          <div className={s.detail}>
            <button aria-label="Close inspection" onClick={reset}>
              <X size={17} />
            </button>
            <strong>
              0{focus.index + 1} &nbsp; {focused.title}
            </strong>
            <p>{focused.note}</p>
            <button
              onClick={async () => {
                if (build.evidence[active].length) openShot(focused.shot);
                else {
                  if (document.fullscreenElement)
                    await document.exitFullscreen();
                  jump("report-" + (focused.shot + 1));
                }
              }}
            >
              View evidence <Expand size={13} />
            </button>
            <button onClick={() => inspect((focus.index + 1) % 3)}>
              Next point <ArrowRight size={13} />
            </button>
          </div>
        )}
        <div className={s.summary}>
          <span ref={caption}>{captions[active][2]}</span>
          <span>Illustration</span>
        </div>
        {ready && (
          <input
            ref={slider}
            data-lab={active}
            type="range"
            min="0"
            max="100"
            defaultValue="100"
            aria-label="Lab replay position"
            onInput={(e) => {
              if (focused) reset();
              viewer.seek(Number(e.currentTarget.value) / 100);
            }}
          />
        )}
        <div className={s.controls}>
          {ready ? (
            <button
              aria-label="Replay lab"
              onClick={() => {
                if (focused) reset();
                viewer.replay();
              }}
            >
              <RefreshCw size={14} /> Replay
            </button>
          ) : (
            <small>Loading 3D</small>
          )}
          {chapters.length > 1 ? (
            <div>
              <button
                aria-label="Previous lab"
                disabled={!active}
                onClick={() => changeLab(active - 1)}
              >
                <ChevronLeft size={18} />
              </button>
              <span>Lab 0{active + offset}</span>
              <button
                aria-label="Next lab"
                disabled={active === chapters.length - 1}
                onClick={() => changeLab(active + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          ) : (
            <span>ICMP</span>
          )}
          {ready && (
            <button aria-label="Reset view" onClick={reset}>
              <RotateCcw size={14} /> Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Evidence({
  build,
  lab,
  url,
  children,
  openRef,
}: {
  build: Build;
  openRef: React.RefObject<((i: number) => void) | null>;
  lab: number;
  url: string;
  children: React.ReactNode;
}) {
  const { chapters, evidence, offset } = build;
  const gallery = evidence[lab];
  const [index, setIndex] = useState(chapters[lab].focus);
  const dialog = useRef<HTMLDialogElement>(null);
  useImperativeHandle(
    openRef,
    () => (i: number) => {
      setIndex(i);
      dialog.current?.showModal();
    },
    [],
  );
  const [file, caption] = gallery[index] ?? ["", ""];
  const src = `${assets(build)}/lab-0${lab + offset}/${file}`;
  const controls = (
    <div className={s.galleryNav}>
      <button
        disabled={gallery.length === 1}
        aria-label="Previous screenshot"
        onClick={() => setIndex((index + gallery.length - 1) % gallery.length)}
      >
        <ChevronLeft size={18} />
      </button>
      <span>
        {index + 1} / {gallery.length}
      </span>
      <button
        disabled={gallery.length === 1}
        aria-label="Next screenshot"
        onClick={() => setIndex((index + 1) % gallery.length)}
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
  const image = (
    <Image
      key={src}
      src={src}
      alt={caption}
      fill
      unoptimized
      style={{ objectFit: "contain" }}
      referrerPolicy="no-referrer"
    />
  );
  return (
    <>
      {" "}
      {gallery.length > 0 && (
        <section id="lab-evidence" className={s.evidence}>
          <div className={s.line}>
            <h3>{"contents" in build ? "Project evidence" : "Lab evidence"}</h3>
            {controls}
          </div>
          <button
            className={s.preview}
            aria-label="Expand screenshot"
            onClick={() => dialog.current?.showModal()}
          >
            {image}
            <Expand size={19} />
          </button>
          <p aria-live="polite">{caption}</p>

          <dialog
            ref={dialog}
            aria-label="Screenshot viewer"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight")
                setIndex((index + 1) % gallery.length);
              if (e.key === "ArrowLeft")
                setIndex((index + gallery.length - 1) % gallery.length);
            }}
          >
            <div className={s.line}>
              {controls}
              <button
                aria-label="Close viewer"
                onClick={() => dialog.current?.close()}
              >
                <X size={22} />
              </button>
            </div>
            <div className={s.full}>{image}</div>
            <a href={src} target="_blank" rel="noreferrer">
              {caption} <ArrowUpRight size={15} />
            </a>
          </dialog>
        </section>
      )}
      <OpenCapture.Provider
        value={(i) => {
          setIndex(i);
          dialog.current?.showModal();
        }}
      >
        {children}
      </OpenCapture.Provider>
      <div className={s.source}>
        <a href={url} target="_blank" rel="noreferrer">
          Original report on GitHub <ArrowUpRight size={14} />
        </a>
        <button onClick={() => jump("lab-start")}>Back to top ↑</button>
      </div>
    </>
  );
}

function jump(id: string) {
  const node = document.getElementById(id);
  node?.scrollIntoView({ behavior: "instant", block: "start" });
  node?.focus({ preventScroll: true });
}
const contents = [
  "Overview",
  "Objectives",
  "Environment",
  "Practical activities",
  "Troubleshooting",
  "Verification",
  "Skills",
  "Conclusion",
  "What’s next",
];

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("popstate", callback);
  };
}
function initialView() {
  let preference = new URLSearchParams(location.search).get("view");
  try {
    preference ??= localStorage.getItem("lab-view");
  } catch {}
  return preference === "2d" ||
    (!preference && matchMedia("(prefers-reduced-motion: reduce)").matches)
    ? "2d"
    : "3d";
}
export default function LabReader({
  course,
  soc = false,
  reports,
  notes,
}: {
  course?: Course;
  soc?: boolean;
  notes: React.ReactNode[];
  reports: IndependentLabItem[];
}) {
  const build = course ?? (soc ? builds.soc : builds.server);
  const interactive = build.scenes.length > 0;
  const { chapters, evidence, offset } = build;
  const [active, setActive] = useState(0);
  const openRef = useRef<((index: number) => void) | null>(null);
  const [choice, setMode] = useState<"2d" | "3d" | null>(null);
  const preferred = useSyncExternalStore(subscribe, initialView, () => "2d");
  const mode = interactive ? (choice ?? preferred) : "2d";
  const [unavailable, setUnavailable] = useState(false);
  const fallback = useCallback(() => {
    setUnavailable(true);
    setMode("2d");
  }, []);
  function changeMode(next: "2d" | "3d") {
    const url = new URL(location.href);
    url.searchParams.set("view", next);
    history.replaceState(history.state, "", url);
    try {
      localStorage.setItem("lab-view", next);
    } catch {}
    setMode(next);
  }
  const panel = useRef<HTMLDivElement>(null);
  const chapter = chapters[active];
  const hasImages = evidence[active].length > 0;
  const single = chapters.length === 1;
  const total = evidence.flat().length;
  const outline = course
    ? course.contents[active]
    : soc && active === 5
      ? [...contents.slice(0, 8), "Incident report"]
      : soc && active === 0
        ? [...contents, "Project guide"]
        : contents;
  useEffect(() => {
    if (single) return;
    function sync() {
      const match = location.hash.match(/^#lab-0([0-7])$/);
      setActive(
        match && Number(match[1]) - offset < chapters.length
          ? Math.max(0, Number(match[1]) - offset)
          : 0,
      );
    }
    sync();
    function followLink() {
      sync();
      panel.current?.scrollIntoView({ behavior: "instant" });
    }
    window.addEventListener("hashchange", followLink);
    return () => window.removeEventListener("hashchange", followLink);
  }, [offset, chapters.length, single]);
  function select(i: number) {
    if (active === i) return;
    history.pushState(null, "", "#lab-0" + (i + offset));
    setActive(i);
    if (
      !document.fullscreenElement &&
      (panel.current?.getBoundingClientRect().top ?? 0) < -10
    )
      panel.current?.scrollIntoView({ behavior: "instant" });
  }
  return (
    <main
      className={s.reader}
      data-mode={mode ?? "2d"}
      style={{ "--light": chapter.color } as CSSProperties}
    >
      <header className={s.line}>
        <Link
          href={
            course?.parent?.url ??
            (course ? "/#projects" : "/#independent-projects")
          }
        >
          <ArrowLeft size={16} />{" "}
          {course?.parent?.title ??
            (course ? "Course projects" : "Flagship labs")}
        </Link>
        <Link href="/">Jothish Gandham</Link>
      </header>
      <div className={s.heading}>
        <span>
          {course
            ? "Course project " + course.id
            : soc
              ? "Case study 02   /   Linux host investigation"
              : "Case study 01   /   Linux administration"}
        </span>
        <h1>
          {course
            ? course.title
            : soc
              ? "Investigating a Linux host"
              : "Hardening an Ubuntu server"}
          <span>.</span>
        </h1>
        <p>
          {course
            ? single
              ? chapter.intro
              : course.description
            : soc
              ? "Six labs following a simulated incident from the first log entries to verified containment and a Tier 1 report."
              : "Seven labs, from an isolated virtual machine to a monitored server with a tested recovery plan."}
        </p>
      </div>
      <div ref={panel} id="lab-start" tabIndex={-1}>
        <div className={s.modeBar}>
          <div role="group" aria-label="Project view">
            {interactive && (
              <button
                aria-pressed={mode === "3d"}
                disabled={unavailable}
                onClick={() => changeMode("3d")}
              >
                <Box size={16} />
                3D lab
              </button>
            )}
            {!interactive ? (
              <span className={s.readOnly}>
                <BookOpen size={16} />
                Report
              </span>
            ) : (
              <button
                aria-pressed={mode !== "3d"}
                onClick={() => changeMode("2d")}
              >
                <BookOpen size={16} />
                Report
              </button>
            )}
          </div>
          <span role="status">
            {unavailable
              ? "3D unavailable · All reports and images are available below."
              : (single
                  ? outline.length + " sections"
                  : chapters.length + " labs") +
                (total ? "  /  " + total + " screenshots" : "")}
          </span>
        </div>
        {!single && (
          <nav className={s.nav} aria-label="Select lab">
            {chapters.map(({ label, icon: Icon = BookOpen }, i) => (
              <button
                key={label}
                aria-label={reports[i].code + " " + label}
                aria-current={i === active ? "step" : undefined}
                onClick={() => select(i)}
              >
                <Icon size={17} />
                <span>0{i + offset}</span>
                <b>{label}</b>
              </button>
            ))}
          </nav>
        )}
        <div className={s.layout}>
          {mode === "3d" ? (
            <LabModel
              build={build}
              active={active}
              select={select}
              openShot={(i) => openRef.current?.(i)}
              onUnavailable={fallback}
            />
          ) : (
            <aside className={s.outline}>
              <span className={s.kicker}>
                {!single && "Lab 0" + (active + offset) + " · "}Contents
              </span>
              {hasImages && (
                <button onClick={() => jump("lab-evidence")}>
                  Screenshots <span>{evidence[active].length}</span>
                </button>
              )}
              {outline.map((title, i) => (
                <button key={title} onClick={() => jump("report-" + (i + 1))}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {title}
                </button>
              ))}
            </aside>
          )}
          <article key={active}>
            {(!single || mode === "3d") && (
              <>
                <div aria-live="polite">
                  <span className={s.kicker}>
                    {single
                      ? "Incident analysis"
                      : reports[active].code + " / " + reports[active].title}
                  </span>
                  <h2>{chapter.title}</h2>
                </div>
                {!single && <p>{chapter.intro}</p>}
                {!single && (
                  <>
                    <div className={s.shortcuts}>
                      <button onClick={() => jump("report-1")}>
                        <BookOpen size={15} />
                        Read full lab
                      </button>
                      {hasImages && (
                        <button onClick={() => jump("lab-evidence")}>
                          Screenshots <ArrowDown size={15} />
                        </button>
                      )}
                      {soc && active === 5 && (
                        <button onClick={() => jump("report-9")}>
                          Incident report <ArrowDown size={15} />
                        </button>
                      )}
                    </div>
                  </>
                )}
                {"facts" in chapter && (
                  <>
                    <dl>
                      {chapter.facts.map(([key, value]) => (
                        <div key={key}>
                          <dt>{key}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <h3>What I found</h3>
                    <p>{chapter.finding}</p>
                    <h3>
                      {!soc && active === 0
                        ? "What came next"
                        : "How I verified it"}
                    </h3>
                    <p>{chapter.result}</p>
                  </>
                )}
              </>
            )}
            <Evidence
              build={build}
              openRef={openRef}
              lab={active}
              url={reports[active].url}
            >
              {notes[active]}
            </Evidence>
            <div className={s.line}>
              {!single && (
                <button disabled={!active} onClick={() => select(active - 1)}>
                  <ArrowLeft size={16} /> Previous
                </button>
              )}
              {active < chapters.length - 1 ? (
                <button onClick={() => select(active + 1)}>
                  Next · {chapters[active + 1].label} <ArrowRight size={16} />
                </button>
              ) : (
                <Link
                  href={
                    course?.parent?.url ??
                    (course ? "/#projects" : "/#independent-projects")
                  }
                >
                  {course?.parent?.title ??
                    (course ? "All projects" : "All builds")}{" "}
                  <ArrowRight size={16} />
                </Link>
              )}
            </div>
          </article>
        </div>
      </div>
    </main>
  );
}
