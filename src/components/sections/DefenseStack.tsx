"use client";

import { Launcher } from "@/components/soc/Launcher";
import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { ArrowUpRight, Layers, RotateCcw, RotateCw, ShieldCheck } from "lucide-react";
import { independentProjects, flagshipLabUrl } from "@/lib/projects/independentProjects";
import AttackMap from "@/components/ui/AttackMap";
import styles from "./DefenseStack.module.css";

const layers = [
  {
    name: "Prevent",
    detail: "I restricted SSH to key-based access and tested the firewall from a second machine.",
    lab: independentProjects[0].labs[3],
  },
  {
    name: "Detect",
    detail: "I compared failed SSH logins with verified key fingerprints to separate suspicious activity from normal access.",
    lab: independentProjects[1].labs[2],
  },
  {
    name: "Respond",
    detail: "I traced an unexpected listener on port 8888 to its process and contained it in my Ubuntu lab.",
    lab: independentProjects[1].labs[4],
  },
];

const rate = 343_823_407 / (90 * 86400);
const format = new Intl.NumberFormat("en-US");

function tabStart() {
  const key = "portfolio.defense.started";
  const now = performance.timeOrigin;
  try {
    const previous = Number(sessionStorage.getItem(key));
    if (previous > 0 && previous <= now) return previous;
    sessionStorage.setItem(key, String(now));
  } catch {
    // Storage may be disabled in private browsing.
  }
  return now;
}

function VisitEstimate() {
  const output = useRef<HTMLSpanElement>(null);
  const visible = useInView(output);
  const start = useRef(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    start.current ||= tabStart();
    if (!visible || paused) return;
    const update = () => {
      if (output.current && !document.hidden) {
        output.current.textContent = format.format(Math.floor(Math.max(0, Date.now() - start.current) * rate / 1000));
      }
    };
    let timer: number | undefined;
    const sync = () => {
      window.clearInterval(timer);
      if (!document.hidden) {
        update();
        timer = window.setInterval(update, 1000);
      }
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [visible, paused]);

  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.19em] text-[var(--danger)]">
        Global estimate · since this tab opened
      </p>
      <div className="my-3 flex flex-wrap items-center gap-4">
        <span ref={output} className="text-[clamp(2rem,9vw,4rem)] whitespace-nowrap font-semibold tracking-tighter tabular-nums">
          —
        </span>
          <button type="button" className={styles.control} onClick={() => setPaused(!paused)}>
            {paused ? "Resume" : "Pause"}
          </button>
      </div>
      <h2 id="defense-title" className="text-2xl font-semibold tracking-tight">Web attacks blocked</h2>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted">
        Kaspersky blocked 343.8 million web attacks worldwide in Q1 2026.
        This estimate uses that average of about 44 per second. It measures no activity on your network.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-5">
        <AttackMap />
        <Launcher subtle view="Intel">Threat intel</Launcher>
        <Launcher view="Replay">Incident replay</Launcher>
        <a className={styles.link} href="https://securelist.com/malware-report-q1-2026-pc-iot-statistics/119828/" target="_blank" rel="noopener noreferrer">
          Source report <ArrowUpRight size={14} />
        </a>
      </div>
    </div>
  );
}

export default function DefenseStack() {
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const rack = useRef<HTMLDivElement>(null);
  const angle = useRef(-34);
  const start = useRef<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const visible = useInView(stage);
  const layer = layers[active];

  function rotate(degrees: number) {
    angle.current = degrees;
    rack.current?.style.setProperty("--yaw", degrees + "deg");
  }

  return (
    <section id="defense" aria-labelledby="defense-title" className="relative border-b border-surface">
      <div className="mx-auto max-w-7xl px-6 md:px-12 lg:px-20 py-12">
        <div className="scene-entry grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <VisitEstimate />
          <div className="rounded-md border border-border bg-background">
            <div className={styles.stage} ref={stage} data-visible={visible}>
              <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                <span className="text-[10px] font-mono tracking-widest uppercase text-muted">Ubuntu lab / 3D</span>
                <button type="button" className={styles.control} aria-pressed={expanded} onClick={() => setExpanded(!expanded)}>
                  <Layers size={13} /> {expanded ? "Collapse" : "Expand"}
                </button>
              </div>
              <div className={styles.scene} aria-hidden="true"
                onPointerDown={event => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  start.current = event.clientX - angle.current * 2;
                }}
                onPointerMove={event => {
                  if (start.current !== null) rotate((event.clientX - start.current) / 2);
                }}
                onLostPointerCapture={() => { start.current = null; }}
              >
                <div className={styles.rack} ref={rack}>
                  {layers.map(({name}, i) => (
                    <div key={name} className={styles.unit} data-active={active === i}
                      style={{ transform: `translateY(${(i - 1) * (expanded ? 68 : 38)}px) translateZ(${active === i ? 14 : 0}px)` }}>
                      <div className={styles.lid}>{i === 0 && <ShieldCheck size={48} />}</div>
                      {[0, 90, 180, 270].map(turn => (
                        <div key={turn} className={styles.face} style={{ transform: `rotateY(${turn}deg) translateZ(76px)` }}>
                          <i /> <b /> <span>0{i + 1}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <div className="absolute bottom-2 inset-x-0 flex items-center justify-center gap-3">
                <button type="button" aria-label="Rotate left" className={styles.control} onClick={() => rotate(angle.current - 30)}><RotateCcw size={14} /></button>
                <span className="font-mono text-[9px] uppercase tracking-widest text-muted">Drag to rotate</span>
                <button type="button" aria-label="Rotate right" className={styles.control} onClick={() => rotate(angle.current + 30)}><RotateCw size={14} /></button>
              </div>
            </div>
            <div className="grid grid-cols-3 border-y border-border">
              {layers.map(({name}, i) => (
                <button type="button" key={name} aria-pressed={active === i} className={styles.layer}
                  onClick={() => { setActive(i); setExpanded(true); }}>{name}</button>
              ))}
            </div>
            <div className="p-5" aria-live="polite">
              <p className="text-sm leading-6 text-muted min-h-12">{layer.detail}</p>
              <a className={styles.link + " mt-3"} href={flagshipLabUrl(layer.lab)} target="_blank" rel="noopener noreferrer">
                View lab evidence <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
