import ProjectCover from "@/components/ui/ProjectCover";
import { courseUrl } from "@/lib/projects/courseRoutes";
import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Fingerprint, FlipHorizontal } from "lucide-react";
import { projects } from "@/lib/projects/projectData";
import { independentProjects } from "@/lib/projects/independentProjects";
import { googleSpecializations } from "@/components/sections/about/data";
import type { View } from "./Launcher";
import s from "./Center.module.css";

const cases = projects.map(p => ({
  id:p.id,title: p.title, image: p.images?.cover, label: p.category, summary: p.description,
  tags: p.skills, url: courseUrl(p.id),
}));
const builds = independentProjects.map(p => ({
  id:p.id,title: p.title, image: p.coverImage, label: p.category, summary: p.outcome,
  tags: p.technologies, url: p.caseStudy ?? p.githubUrl,
}));
const badges = googleSpecializations.map(p => ({
  title: p.title, image: p.credlyBadge.image, label: p.provider + " / " + p.credlyBadge.issuedDate,
  summary: p.professionalCertificate.overview, tags: p.highlights, url: p.credlyBadge.badgeUrl,
}));
const identity = [{
  title: "Jothish Gandham", label: "Analyst ID / Portfolio", image: "/images/profile.jpeg",
  summary: "I build defensive cybersecurity skills through Linux administration, network analysis and incident investigation.",
  tags: ["SIEM", "Linux", "Python", "SQL", "Wireshark", "Incident response"],
  url: "https://github.com/jothish-blip",
}];

export default function Collection({ view, labs }: { view: View; labs: boolean }) {
  const gallery = view === "Projects";
  const badge = view === "Badges";
  const cards: Array<(typeof cases)[number] | (typeof identity)[number]> = gallery ? (labs ? [...cases, ...builds] : cases) : badge ? badges : identity;
  const [index, setIndex] = useState(0);
  const [back, setBack] = useState(false);
  const [angle, setAngle] = useState(-9);
  const current = cards[index] ?? cards[0];
  function change(offset: number) {
    setIndex((cards.indexOf(current) + cards.length + offset) % cards.length);
    setBack(false);
  }

  return (
    <div className={s.collection}>
      <div className={s.preview}>
        {gallery && [-1,1].map(offset => {
          const neighbor = cards[(cards.indexOf(current) + cards.length + offset) % cards.length];
          return <button className={s.neighbor} key={offset} onClick={() => change(offset)} aria-label={"Show " + neighbor.title}>
            {"id" in neighbor && neighbor.image ? <ProjectCover id={neighbor.id} poster={neighbor.image} active={false}/> : neighbor.image && <Image src={neighbor.image} fill sizes="240px" alt="" className="object-cover" />}
          </button>;
        })}
        <button type="button" key={current.title} className={s.card} data-gallery={gallery} aria-label="Flip card" aria-pressed={back}
          onClick={() => setBack(!back)}
          style={{ transform: `rotateX(5deg) rotateY(${angle + (back ? 180 : 0)}deg)` }}>
          <span className={s.front}>
            <span className={s.label}>{current.label}</span>
            <span className={s.art}>
              {"id" in current && current.image ? <ProjectCover id={current.id} poster={current.image} active={!back}/> : current.image && <Image src={current.image} alt="" fill sizes="(max-width: 600px) 75vw, 420px"
                className={badge ? "object-contain p-2" : gallery ? "object-contain bg-slate-950/50" : "object-cover object-center"} />}
            </span>
            <strong>{current.title}</strong>
          </span>
          <span className={s.back}>
            <Fingerprint size={40} className="text-cyan-200" />
            <span className={s.label}>{gallery ? "Project skills" : badge ? "Credential skills" : "Technical focus"}</span>
            <span className="text-sm leading-6">{current.tags.slice(0,6).join("  /  ")}</span>
          </span>
        </button>
      </div>
      <div className="flex flex-col items-start gap-4">
        <p className={s.label}>{view} / {String(cards.indexOf(current) + 1).padStart(2,"0")} of {String(cards.length).padStart(2,"0")}</p>
        <h3 className="text-2xl font-semibold tracking-tight">{current.title}</h3>
        <p className="text-sm leading-6 text-slate-300">{current.summary}</p>
        <label className="flex items-center gap-4 text-xs text-slate-300">Rotate
          <input className="accent-cyan-300" type="range" min="-55" max="55" value={angle} onChange={event => setAngle(+event.target.value)} />
        </label>
        <div className="flex gap-2">
          {cards.length > 1 && <button className={s.action} aria-label="Previous card" onClick={() => change(-1)}><ChevronLeft /></button>}
          <button className={s.action} onClick={() => setBack(!back)}><FlipHorizontal />{back ? "Show front" : "Show skills"}</button>
          {cards.length > 1 && <button className={s.action} aria-label="Next card" onClick={() => change(1)}><ChevronRight /></button>}
        </div>
        {current.url && <a className={s.action} href={current.url} target="_blank" rel="noopener noreferrer">
          {badge ? "Verify on Credly" : gallery ? "Open project" : "GitHub profile"} <ArrowUpRight />
        </a>}
      </div>
    </div>
  );
}
