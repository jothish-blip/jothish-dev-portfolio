import { courseUrl } from "@/lib/projects/courseRoutes";
import Image from "next/image";
import { ArrowUpRight, Mail } from "lucide-react";
import type { View } from "./Launcher";
import { projects } from "@/lib/projects/projectData";
import { independentProjects } from "@/lib/projects/independentProjects";
import { googleSpecializations } from "@/components/sections/about/data";
import s from "./Center.module.css";

export default function Recruiter({ open, labs }: { open: (view: View) => void; labs: boolean }) {
  const highlights = labs ? independentProjects : [projects[2],projects[6]];
  return (
    <div className={s.investigation}>
      <div className="space-y-5">
        <div className="flex items-center gap-4">
          <Image alt="Jothish Gandham" width={78} height={92} src="/images/profile.jpeg" className="h-[92px] object-cover rounded-md border border-white/20" />
          <div>
            <p className={s.label}>Recruiter mode · 60-second brief</p>
            <h3 className="text-2xl font-semibold">Jothish Gandham</h3>
            <p className="text-sm text-indigo-200">Open to SOC opportunities · Guntur, India</p>
          </div>
        </div>
        <p className="text-sm text-slate-300 leading-6">I’m a cybersecurity student at Sandip University, Nashik (B.Tech CSE, 2024–2028). My work focuses on investigating alerts, reviewing Linux logs and documenting findings.</p>
        <p className="font-mono text-sm text-cyan-200">Linux · Splunk · Wireshark · SQL · Python</p>
        <div className="flex flex-wrap gap-2">
          <a className={s.action} href="/resume" target="_blank" rel="noopener noreferrer">Résumé <ArrowUpRight /></a>
          <a className={s.action} href="mailto:jothishgandham2@gmail.com"><Mail />Email Jothish</a>
        </div>
      </div>
      <div className="space-y-4">
        <h4 className={s.label}>Selected work</h4>
        {highlights.map(p => <a className="block border-b border-white/15 pb-4 hover:text-cyan-200" key={p.id} href={"projectNumber" in p ? courseUrl(p.id) : p.caseStudy ?? p.githubUrl} target="_blank" rel="noopener noreferrer">
          <span className="text-sm font-semibold">{p.title} ↗</span>
          <p className="text-sm text-slate-300 mt-1">{p.outcome || p.description}</p>
        </a>)}
        <div className="flex flex-wrap gap-2">
          <button className={s.action} onClick={() => open("Badges")}>{googleSpecializations.length} Google badges</button>
          <button className={s.action} onClick={() => open("Assistant")}>Ask about my work</button>
        </div>
      </div>
    </div>
  );
}
