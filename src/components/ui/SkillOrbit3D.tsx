"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface OrbitTool {
  name: string;
  domainId: string;
  angleDeg: number;
  ring: "inner" | "outer";
}

const ORBIT_TOOLS: OrbitTool[] = [
  { name: "Splunk", domainId: "domain-soc", angleDeg: 18, ring: "outer" },
  { name: "Wazuh", domainId: "domain-soc", angleDeg: 110, ring: "inner" },
  { name: "Suricata", domainId: "domain-network", angleDeg: 78, ring: "outer" },
  { name: "Wireshark", domainId: "domain-network", angleDeg: 205, ring: "outer" },
  { name: "Ubuntu", domainId: "domain-os", angleDeg: 145, ring: "outer" },
  { name: "auditd", domainId: "domain-dfir", angleDeg: 265, ring: "inner" },
  { name: "Python", domainId: "domain-prog", angleDeg: 325, ring: "inner" },
  { name: "Kali", domainId: "domain-tools", angleDeg: 290, ring: "outer" },
];

export default function SkillOrbit3D({
  activeDomainId,
  onSelectDomain,
}: {
  activeDomainId: string;
  onSelectDomain: (domainId: string) => void;
}) {
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (paused) return;

    const interval = setInterval(() => {
      setTick((t) => (t + 0.65) % 360);
    }, 36);

    return () => clearInterval(interval);
  }, [paused]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mt-4 pt-4 border-t border-surface shrink-0"
    >
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="font-mono text-[8px] uppercase tracking-[0.26em] text-muted">
          3D Tool Orbit
        </span>
        <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-muted/60">
          {paused ? "Paused" : "Click Node"}
        </span>
      </div>

      <div
        className="relative h-44 w-full rounded-md border border-surface bg-surface/10 overflow-hidden flex items-center justify-center"
        style={{ perspective: "700px" }}
      >
        {/* Center Core Hub */}
        <div
          className="w-8 h-8 rounded-full border flex items-center justify-center z-10 bg-background/80 backdrop-blur-sm shadow-lg"
          style={{
            borderColor: "color-mix(in srgb, var(--accent-skills) 50%, transparent)",
            boxShadow: "0 0 20px color-mix(in srgb, var(--accent-skills) 20%, transparent)",
          }}
        >
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: "var(--accent-skills)" }}
          />
        </div>

        {/* Tilted Orbital Ellipses */}
        <div
          aria-hidden="true"
          className="absolute w-56 h-24 rounded-full border border-dashed border-surface-strong/70 pointer-events-none"
          style={{ transform: "rotateX(58deg) rotateZ(-14deg)" }}
        />
        <div
          aria-hidden="true"
          className="absolute w-36 h-16 rounded-full border border-surface-strong/50 pointer-events-none"
          style={{ transform: "rotateX(58deg) rotateZ(22deg)" }}
        />

        {/* Orbiting Tool Nodes */}
        {ORBIT_TOOLS.map((tool) => {
          const speed = tool.ring === "outer" ? 1 : -1.35;
          const rad = ((tool.angleDeg + tick * speed) * Math.PI) / 180;
          const rx = tool.ring === "outer" ? 108 : 66;
          const ry = tool.ring === "outer" ? 42 : 24;
          const x = Math.cos(rad) * rx;
          const y = Math.sin(rad) * ry;
          const depth = (Math.sin(rad) + 1) * 0.5; // 0 (back) -> 1 (front)
          const isMatch = tool.domainId === activeDomainId;

          return (
            <motion.button
              key={tool.name}
              type="button"
              suppressHydrationWarning
              onClick={() => onSelectDomain(tool.domainId)}
              style={{
                transform: `translate(${x}px, ${y}px) scale(${0.82 + depth * 0.25})`,
                zIndex: Math.round(depth * 20) + (isMatch ? 15 : 0),
                opacity: 0.45 + depth * 0.55,
                ...(isMatch
                  ? {
                      borderColor: "var(--accent-skills)",
                      color: "var(--accent-skills)",
                      boxShadow: "0 0 12px color-mix(in srgb, var(--accent-skills) 35%, transparent)",
                    }
                  : {}),
              }}
              className={`absolute px-2 py-0.5 rounded-sm border font-mono text-[8px] uppercase tracking-[0.16em] transition-colors cursor-pointer bg-background/90 ${
                isMatch ? "font-bold" : "border-surface text-muted hover:text-foreground"
              }`}
            >
              {tool.name}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
