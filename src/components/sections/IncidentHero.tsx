"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  flagshipLabUrl,
  independentProjects,
} from "@/lib/projects/independentProjects";
import s from "./IncidentHero.module.css";

const stages = [
  {
    name: "Signal",
    label: "Port 8888",
    text: "A port scan revealed an unexpected service on my Ubuntu lab server.",
    lab: 1,
    color: "#83adff",
  },
  {
    name: "Trace",
    label: "PID 14033",
    text: "I traced the open port to a Python process and checked its executable.",
    lab: 4,
    color: "#b6a0ff",
  },
  {
    name: "Contain",
    label: "Listener closed",
    text: "I stopped the process and recorded the evidence in my incident report.",
    lab: 5,
    color: "#6af4d3",
  },
];

// Mirror the same board traces on both sides of the stack.
const lanes = Array.from({ length: 11 }, (_, i) => i);
const traces = lanes
  .map(
    (i) =>
      `M80 ${i * 10 - 70}l95 -48h${i * 7 + 12}l136 -68M70 ${i * 8 - 32}l145 72h${i * 5 + 12}l100 50`,
  )
  .join("");
const pins = lanes.map((i) => `M${187 + i * 7} ${i * 10 - 118}h.1`).join("");

function ModuleArt({ stage }: { stage: number }) {
  const color = stages[stage].color;
  return (
    <svg className={s.art} aria-hidden viewBox="0 0 600 352" fill="none">
      <defs>
        <linearGradient id="edgeJG">
          <stop stopColor="#424fbd" />
          <stop offset=".16" stopColor="#151c55" />
          <stop offset=".48" stopColor="#505ed3" />
          <stop offset=".5" stopColor="#b5d1ff" />
          <stop offset=".53" stopColor="#4148b4" />
          <stop offset=".9" stopColor="#12183d" />
          <stop offset="1" stopColor="#7181f6" />
        </linearGradient>
        <linearGradient id="glassJG" x1="0" y1="1" x2=".65" y2="0">
          <stop stopColor="#b4dfff" />
          <stop offset=".25" stopColor="#5462eb" />
          <stop offset=".68" stopColor="#273694" />
          <stop offset="1" stopColor="#7885ff" />
        </linearGradient>
        <radialGradient id="haloJG">
          <stop stopColor={color} stopOpacity=".62" />
          <stop offset="1" stopColor="#5961ff" stopOpacity="0" />
        </radialGradient>
        <pattern
          id="latticeJG"
          width="32"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 8 16 0 32 8 16 16Z"
            stroke="#c5cdff"
            opacity=".21"
            strokeWidth=".6"
          />
        </pattern>
        <path
          id="plateJG"
          d="M-161 -6 -13 -80 Q0 -86 13 -80 L161 -6 Q173 0 161 6 L13 80 Q0 86 -13 80 L-161 6 Q-173 0 -161 -6Z"
        />
        <path
          id="crestJG"
          d="M0 -64 Q28 -49 51 -47 V-9 Q51 32 0 59 Q-51 32 -51 -9 V-47 Q-28 -49 0 -64Z"
        />
      </defs>
      <ellipse cx="300" cy="192" rx="307" ry="197" fill="url(#haloJG)" />
      <path fill="url(#latticeJG)" d="M0 0H600V352H0Z" opacity=".5" />
      <g id="circuitJG" transform="translate(300 210)" stroke={color}>
        <path opacity=".34" d={traces} />
        <path opacity=".85" d={pins} strokeLinecap="round" strokeWidth="3" />
        <path
          key={stage}
          className={s.pulse}
          strokeWidth="2"
          d="M319 -144l-136 68h-39l-92 46M52 -2l145 72h36l100 50"
        />
      </g>
      <use href="#circuitJG" transform="translate(600 0) scale(-1 1)" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(300 ${245 - i * 55})`}>
          <g
            className={s.plate}
            style={{ transform: stage === i ? "translateY(-14px)" : "none" }}
          >
            <path
              d="M-167 0v16q0 4 7 7L-13 97Q0 103 13 97L160 23q7 -3 7 -7V0"
              fill="url(#edgeJG)"
              stroke="#9daaff"
            />
            {[4, 8, 12].map((y) => (
              <path
                key={y}
                transform={`translate(0 ${y})`}
                d="M-167 0q0 3 7 6L-13 80Q0 86 13 80L160 6q7 -3 7 -6"
                stroke={stage === i ? color : "#16184e"}
                strokeWidth={y === 8 ? 3 : 1}
              />
            ))}
            <use
              href="#plateJG"
              fill="url(#glassJG)"
              stroke="#cadcff"
              strokeWidth="1.7"
            />
            <use href="#plateJG" fill="url(#latticeJG)" />
            <use
              href="#plateJG"
              transform="scale(.9)"
              stroke="#d3f7ff"
              opacity=".7"
            />
            {stage === i && (
              <use
                key={stage}
                className={s.trace}
                href="#plateJG"
                stroke="white"
                strokeWidth="3"
              />
            )}
            {[0, 1, 2].map((j) => (
              <circle
                key={j}
                cx={-138 + j * 10}
                cy={29 + j * 5}
                r="2.3"
                fill={j === stage ? "white" : color}
              />
            ))}
          </g>
        </g>
      ))}
      <g transform="translate(300 113)">
        <ellipse cy="23" rx="124" ry="70" fill="url(#haloJG)" />
        <g key={stage} className={s.crest}>
          <use
            href="#crestJG"
            x="-6"
            y="4"
            fill="url(#edgeJG)"
            stroke={color}
            strokeWidth="2"
          />
          <use
            href="#crestJG"
            fill="url(#glassJG)"
            stroke="#eef8ff"
            strokeWidth="2.2"
          />
          <use
            href="#crestJG"
            transform="scale(.88)"
            fill="#121e66"
            fillOpacity=".7"
            stroke={color}
          />
          <path d="M-43 -41L0 -54L42 -41L-39 5Z" fill="#fff" opacity=".1" />
          <path
            d={
              [
                "M-31 -4H-17L-9 -20L3 11L12 -10L18 -4H31",
                "M12 7l12 12M16 -7a17 17 0 1 1 -34 0a17 17 0 1 1 34 0",
                "M-21 -4l14 14 28 -30",
              ][stage]
            }
            stroke="white"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );
}

export default function IncidentHero() {
  const [stage, setStage] = useState(0);
  const step = stages[stage];
  return (
    <section aria-label="Linux investigation preview" className={s.panel}>
      <div className={s.caption}>
        <span>Linux investigation</span>
        <span>0{stage + 1} / 03</span>
      </div>
      <ModuleArt stage={stage} />
      <div className={s.rail} role="group" aria-label="Investigation stage">
        {stages.map(({ name, color }, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={i === stage}
            onClick={() => setStage(i)}
            style={{ borderColor: i === stage ? color : undefined }}
          >
            <span aria-hidden>0{i + 1}</span> {name}
          </button>
        ))}
      </div>
      <div className={s.detail} aria-live="polite">
        <a href={flagshipLabUrl(independentProjects[1].labs[step.lab])}>
          {step.label}{" "}
          <span>
            Open lab <ArrowUpRight size={16} />
          </span>
        </a>
        <p>{step.text}</p>
      </div>
    </section>
  );
}
