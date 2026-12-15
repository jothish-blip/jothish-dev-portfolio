"use client";

import { useState } from "react";
import { ArrowUpRight, Monitor, ShieldCheck, Fingerprint, FolderOpen, Network, Activity, Award, Building2, ClipboardCheck, Radio, MessageSquare, BriefcaseBusiness } from "lucide-react";
import type { View } from "./Launcher";
import City from "./City";
import Simulator from "./Simulator";
import Intel from "./Intel";
import Assistant from "./Assistant";
import Recruiter from "./Recruiter";
import Investigation from "./Investigation";
import Collection from "./Collection";
import s from "./Center.module.css";

const primary: View[] = ["City", "Desk", "Simulator", "Intel", "Assistant", "Recruiter"];
const deskViews: View[] = ["Desk", "Network", "Replay", "Projects", "Badges", "Analyst ID"];
const icons = { City: Building2, Simulator: ClipboardCheck, Intel: Radio, Assistant: MessageSquare, Recruiter: BriefcaseBusiness, Desk: Monitor, Network, Replay: Activity, Projects: FolderOpen, Badges: Award, "Analyst ID": Fingerprint };

function Desk({ open, labs }: { open: (view: View) => void; labs: boolean }) {
  const [angle, setAngle] = useState(0);
  return (
    <>
      <div className={s.room}>
        <div className={s.equipment} style={{ transform: `rotateX(-5deg) rotateY(${angle}deg)` }}>
          <div className={s.table} aria-hidden="true">
            <div className={s.keyboard} /><div className={s.mouse} />
          </div>
          <button className={s.screen} onClick={() => open(labs ? "Network" : "Badges")}>
            <span>{labs ? "Network" : "Badges"} <ArrowUpRight /></span>
            <svg viewBox="0 0 180 106" aria-hidden="true">
              <path d="M24 54L90 18L156 54L90 88Z M24 54H156 M90 18V88" stroke="currentColor" opacity=".6" fill="none"/>
              {[[24,54],[90,18],[156,54],[90,88],[90,54]].map(([x,y]) =>
                <g key={x + "-" + y}><circle cx={x} cy={y} r="10" fill="#162954" stroke="currentColor"/><circle cx={x} cy={y} r="4" fill="currentColor"/></g>)}
            </svg>
          </button>
          <button className={s.screen} onClick={() => open(labs ? "Replay" : "Analyst ID")}>
            <span>{labs ? "Incident replay" : "Analyst ID"} <ArrowUpRight /></span>
            <div className={s.scope}><ShieldCheck size="42%" /></div>
            <strong>{labs ? "Ubuntu lab" : "Jothish Gandham"}</strong>
          </button>
          <button className={s.screen} onClick={() => open("Projects")}>
            <span>Projects <ArrowUpRight /></span>
            <div className={s.rack} aria-hidden="true">
              {[1, 2, 3, 4].map(row => <i key={row} />)}
            </div>
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-300">
        <label htmlFor="soc-camera">Camera angle</label>
        <input id="soc-camera" type="range" min="-24" max="24" value={angle} onChange={event => setAngle(+event.target.value)} className="accent-cyan-300" />
        <button className={s.action} onClick={() => setAngle(0)}>Reset</button>
      </div>
      <p className="mt-4 text-center text-sm text-slate-400">Select a monitor to explore the workstation.</p>
    </>
  );
}

export default function CommandCenter({ initial, labs }: { initial: View; labs: boolean }) {
  const [selected, setSelected] = useState(initial);
  const enabled = (view: View) => labs || (view !== "Network" && view !== "Replay");
  const view = enabled(selected) ? selected : "Desk";
  const atDesk = deskViews.includes(view);
  function navigation(items: View[], name: string) {
    return <nav aria-label={name} className={s.nav}>
      {items.filter(enabled).map(key => {
        const Icon = icons[key];
        return <button key={key} aria-pressed={view === key || (name === "Command center" && key === "Desk" && atDesk)}
          onClick={() => setSelected(key)}><Icon size={15} />{key}</button>;
      })}
    </nav>;
  }
  const props = { open: setSelected, labs };
  function content() {
    switch (view) {
      case "City": return <City open={setSelected} />;
      case "Desk": return <Desk {...props} />;
      case "Simulator": return <Simulator {...props} />;
      case "Intel": return <Intel />;
      case "Assistant": return <Assistant {...props} />;
      case "Recruiter": return <Recruiter {...props} />;
      case "Network":
      case "Replay": return <Investigation replay={view === "Replay"} />;
      default: return <Collection view={view} labs={labs} />;
    }
  }
  return (
    <div className={s.center}>
      {navigation(primary, "Command center")}
      {atDesk && navigation(deskViews.slice(1), "Workstation views")}
      <div key={view} className={s.view}>{content()}</div>
    </div>
  );
}
