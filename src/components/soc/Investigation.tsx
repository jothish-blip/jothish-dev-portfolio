import { useEffect, useState } from "react";
import { ArrowUpRight, Laptop, Server, FileSearch, ShieldCheck, ShieldAlert, Pause, Play, RotateCcw } from "lucide-react";
import { independentProjects, flagshipLabUrl } from "@/lib/projects/independentProjects";
import s from "./Center.module.css";

const [hardening, investigation] = independentProjects;
const nodes = [
  { name: "Client", icon: Laptop, title: "Kali workstation", text: "A second virtual machine on my isolated network served as the client for access tests.", lab: hardening.labs[0] },
  { name: "Firewall", icon: ShieldCheck, title: "Host firewall", text: "The Ubuntu host uses UFW to restrict incoming connections. I reviewed the rules alongside the service configuration.", lab: hardening.labs[3] },
  { name: "Server", icon: Server, title: "Ubuntu server", text: "I compared running services with my baseline to find unexpected changes on the host.", lab: investigation.labs[4] },
  { name: "Evidence", icon: FileSearch, title: "Evidence collection", text: "I correlated authentication and system logs, then recorded SHA-256 hashes to check evidence integrity.", lab: investigation.labs[5] },
];
const steps = [
  { node: 0, title: "Establish a baseline", text: "Before the exercise, I recorded the expected connections and preserved the original logs.", lab: investigation.labs[0] },
  { node: 1, title: "Review denied traffic", text: "Firewall logs showed rejected connections in the lab. Those entries alone did not establish a compromise.", lab: investigation.labs[4] },
  { node: 2, title: "Investigate an unexpected service", text: "A listener on port 8888 was missing from the baseline. I matched it to its process and executable.", lab: investigation.labs[4] },
  { node: 2, title: "Contain the service", text: "I stopped the unauthorized lab process and checked that the listener was gone.", lab: investigation.labs[4] },
  { node: 3, title: "Document the findings", text: "I assembled a UTC timeline, checked the evidence hashes and wrote a Tier 1 incident report.", lab: investigation.labs[5] },
];

export default function Investigation({ replay }: { replay: boolean }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const active = replay ? steps[index].node : index;
  const item = replay ? steps[index] : nodes[index];
  const last = index === steps.length - 1;
  useEffect(() => {
    if (!playing || last) return;
    const timer = setTimeout(() => setIndex(index + 1), 4500);
    return () => clearTimeout(timer);
  }, [index, playing, last]);
  function seek(i: number) {
    setPlaying(false);
    setIndex(i);
  }
  return (
    <div className={s.investigation}>
      <div className={s.network}>
        <svg viewBox="0 0 500 320" aria-hidden="true">
          <path d="M80 200L194 100L306 213L420 100" stroke="#415388" strokeWidth="2" fill="none"/>
          <path className={s.packets} d="M80 200L194 100L306 213L420 100" stroke="#72efff" strokeWidth="3" strokeDasharray="7 24" fill="none"/>
        </svg>
        {nodes.map(({icon: Icon, name}, i) => {
          const Symbol = replay && index === 2 && active === i ? ShieldAlert : Icon;
          return <button key={name} aria-pressed={active === i}
            style={{ left: [16,38.8,61.2,84][i] + "%", top: [62.5,31.25,66.56,31.25][i] + "%" }}
            onClick={() => seek(replay ? steps.findIndex(step => step.node === i) : i)}>
            <span><Symbol /></span>{name}
          </button>;
        })}
      </div>
      <div className="flex flex-col items-start gap-4" aria-live="polite">
        <p className={s.label}>{replay ? `Simulated replay / 0${index + 1} of 05` : "Ubuntu lab / logical topology"}</p>
        <h3 className="text-2xl font-semibold tracking-tight">{item.title}</h3>
        <p className="text-sm leading-6 text-slate-300 min-h-[6rem]">{item.text}</p>
        {replay ? <>
          <div className="flex gap-2 w-full">
            {steps.map((step,i) => <button key={step.title} aria-label={step.title} aria-pressed={i === index}
              onClick={() => seek(i)} className={s.step}>0{i+1}</button>)}
          </div>
          <button className={s.action} onClick={() => {
            if (last) setIndex(0);
            setPlaying(last || !playing);
          }}>{last ? <RotateCcw /> : playing ? <Pause /> : <Play />}{last ? "Replay again" : playing ? "Pause" : "Play replay"}</button>
        </> : <p className="text-xs text-slate-400">Select a node to inspect its role.</p>}
        <a href={flagshipLabUrl(item.lab)} target="_blank" rel="noopener noreferrer" className={s.action}>Lab evidence <ArrowUpRight /></a>
      </div>
    </div>
  );
}
