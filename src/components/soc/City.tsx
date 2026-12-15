import { useState } from "react";
import { ArrowUpRight, RotateCcw, RotateCw } from "lucide-react";
import type { View } from "./Launcher";
import s from "./City.module.css";
import ui from "./Center.module.css";

const districts = [
  { view: "Desk", title: "SOC headquarters", text: "Step inside the three-monitor workstation and explore the lab.", color: "#76f1ff", x: 0, y: 0, height: 148 },
  { view: "Simulator", title: "Training lab", text: "Take the analyst’s seat for a simulated shift.", color: "#ffd293", x: -2, y: 0, height: 80 },
  { view: "Intel", title: "Signal tower", text: "Track new entries in CISA’s public vulnerability catalog.", color: "#fca5d7", x: 1, y: -2, height: 111 },
  { view: "Projects", title: "Project archive", text: "Browse case studies, technical skills and project evidence.", color: "#a3aaff", x: 2, y: 0, height: 84 },
  { view: "Badges", title: "Learning center", text: "Rotate the Google credentials and open the original badges.", color: "#81f5c2", x: -1, y: 2, height: 62 },
  { view: "Recruiter", title: "Analyst office", text: "Review my qualifications, selected work and résumé in a minute.", color: "#c4a4ff", x: 3, y: 2, height: 72 },
] satisfies { view: View; title: string; text: string; color: string; x: number; y: number; height: number }[];

const blocks = Array.from({ length: 49 }, (_, i) => {
  const x = i % 7 - 3, y = Math.floor(i / 7) - 3;
  const id = districts.findIndex(d => d.x === x && d.y === y);
  return { x, y, id, height: districts[id]?.height ?? (i * 17 % 32) + 6 };
});

export default function City({ open }: { open: (view: View) => void }) {
  const [turn, setTurn] = useState(0);
  const [selected, select] = useState(0);
  const district = districts[selected];
  const angle = (35 + turn * 15) * Math.PI / 180;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const depth = (x: number, y: number) => x * sin + y * cos;
  const project = (x: number, y: number, h = 0) =>
    [320 + (x * cos - y * sin) * 60, 238 + depth(x,y) * 32 - h].join(",");
  const sorted = [...blocks].sort((a,b) => depth(a.x,a.y) - depth(b.x,b.y));
  return (
    <div className={s.city}>
      <div className={s.map}>
        <svg viewBox="0 0 640 430" aria-label="Interactive 3D cyber city" role="group">
          <defs>
            <pattern id="windows" width="7" height="8" patternUnits="userSpaceOnUse">
              <rect width="3" height="3" fill="#c8eaff" opacity=".45"/>
            </pattern>
          </defs>
          <polygon points={[[-3.5,-3.5],[3.5,-3.5],[3.5,3.5],[-3.5,3.5]].map(([x,y]) => project(x,y)).join(" ")} fill="#101c3b" stroke="#5c70bb"/>
          {Array.from({length:8}, (_,i) => i - 3.5).map(k =>
            <path key={k} d={`M${project(k,-3.5)}L${project(k,3.5)}M${project(-3.5,k)}L${project(3.5,k)}`} stroke="#394e86" />)}
          <path className={s.traffic} d={`M${project(-3.5,.5)}L${project(2.5,.5)}L${project(2.5,-3.5)}M${project(-.5,3.5)}L${project(-.5,-1.5)}L${project(3.5,-1.5)}`} fill="none" stroke="#95ecff" strokeWidth="2" strokeDasharray="10 33"/>
          {sorted.map(({x,y,height,id}) => {
            const marker = districts[id];
            const color = marker?.color ?? "#506198";
            const r = marker ? .36 : .27;
            const corners = [[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]];
            const roof = corners.map(([a,b]) => project(a,b,height));
            return (
              <g key={x + "/" + y} onClick={marker ? () => select(id) : undefined}
                className={marker ? s.tower : undefined} opacity={marker ? 1 : .48} pointerEvents={marker ? "auto" : "none"}>
                {corners.map(([a,b],i) => {
                  const j = (i+1)%4, [c,d] = corners[j];
                  if (depth((a+c)/2,(b+d)/2) <= depth(x,y)) return null;
                  const face = [project(a,b),project(c,d),roof[j],roof[i]].join(" ");
                  return <g key={i}>
                    <polygon points={face} fill={i%2 ? "#19274a" : "#303e74"} stroke={color} strokeWidth=".7"/>
                    <polygon points={face} fill="url(#windows)" opacity={marker ? .95 : .38}/>
                    {marker && [4,9,height-4].map(h => <path key={h} d={`M${project(a,b,h)}L${project(c,d,h)}`} stroke={color} strokeWidth="2"/>)}
                  </g>;
                })}
                <polygon points={roof.join(" ")} fill={marker ? color : "#3e5081"} stroke={color} />
                {marker && <g transform={`translate(${project(x,y,height)})`}>
                  <path d="M0 0V-29" stroke={color} strokeWidth="2"/>
                  {id === selected && <circle cy="-33" r="22" fill="none" stroke={color} opacity=".65" />}
                  <circle cy="-33" r="15" fill={id === selected ? color : "#080f24"} stroke={color} strokeWidth="2"/>
                  <text y="-28" textAnchor="middle" fontFamily="monospace" fontSize="14" fontWeight="bold" fill={id === selected ? "#080f24" : color}>0{id+1}</text>
                </g>}
              </g>
            );
          })}
        </svg>
        <div className="flex items-center justify-center gap-4">
          <button className={ui.action} aria-label="Rotate city left" onClick={() => setTurn(turn-1)}><RotateCcw /></button>
          <span className={ui.label}>Cyber city</span>
          <button className={ui.action} aria-label="Rotate city right" onClick={() => setTurn(turn+1)}><RotateCw /></button>
        </div>
      </div>
      <div className="flex flex-col items-start gap-4">
        <p className={ui.label}>Choose a building</p>
        <div className={s.directory}>
          {districts.map(({title,color},i) => <button key={title} aria-pressed={i === selected} onClick={() => select(i)}>
            <span style={{color}}>0{i+1}</span>{title}
          </button>)}
        </div>
        <p aria-live="polite" className="text-sm text-slate-300 min-h-10">{district.text}</p>
        <button className={ui.action} onClick={() => open(district.view)}>Enter {district.title} <ArrowUpRight /></button>
      </div>
    </div>
  );
}
