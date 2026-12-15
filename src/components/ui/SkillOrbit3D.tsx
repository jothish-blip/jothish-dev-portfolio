"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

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

function position(tool: OrbitTool, offset: number, active: boolean) {
  const rad = ((tool.angleDeg + offset) * Math.PI) / 180;
  const x = Math.cos(rad) * (tool.ring === "outer" ? 108 : 66);
  const y = Math.sin(rad) * (tool.ring === "outer" ? 42 : 24);
  const depth = (Math.sin(rad) + 1) * 0.5;
  return {
    transform: `translate(${x}px, ${y}px) scale(${0.82 + depth * 0.25})`,
    zIndex: Math.round(depth * 20) + (active ? 15 : 0),
    opacity: 0.45 + depth * 0.55,
  };
}

export default function SkillOrbit3D({
  activeDomainId,
  onSelectDomain,
}: {
  activeDomainId: string;
  onSelectDomain: (domainId: string) => void;
}) {
  const orbit = useRef<HTMLDivElement>(null);
  const animations = useRef<Animation[]>([]);
  const elapsed = useRef<CSSNumberish | null>(0);
  const visible = useInView(orbit);
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const stopped = paused || focused || !visible || reduced;

  useEffect(() => {
    const buttons = orbit.current?.querySelectorAll("button");
    if (!buttons || reduced) return;
    // Precompute one complete orbit instead of rendering React every 36ms.
    animations.current = ORBIT_TOOLS.map((tool, index) => {
      const speed = tool.ring === "outer" ? 1 : -1.35;
      const frames = Array.from({ length: 121 }, (_, i) =>
        position(tool, i * 3 * Math.sign(speed), tool.domainId === activeDomainId)
      );
      const animation = buttons[index].animate(frames, {
        duration: (360 * 36) / (0.65 * Math.abs(speed)),
        iterations: Infinity,
      });
      animation.currentTime = elapsed.current;
      return animation;
    });
    return () => {
      elapsed.current = animations.current[0]?.currentTime ?? 0;
      animations.current.forEach((animation) => animation.cancel());
      animations.current = [];
    };
  }, [activeDomainId, reduced]);

  useEffect(() => {
    animations.current.forEach((animation) => {
      if (stopped) animation.pause();
      else animation.play();
    });
  }, [stopped, activeDomainId, reduced]);

  return (
    <div
      ref={orbit}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mt-4 pt-4 border-t border-surface shrink-0"
    >
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="font-mono text-[8px] uppercase tracking-[0.26em] text-muted">
          3D Tool Orbit
        </span>
        <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-muted/60">
          {stopped ? "Paused" : "Click Node"}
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
          const isMatch = tool.domainId === activeDomainId;

          return (
            <button
              key={tool.name}
              type="button"
              suppressHydrationWarning
              onClick={() => onSelectDomain(tool.domainId)}
              style={{
                ...position(tool, 0, isMatch),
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
            </button>
          );
        })}
      </div>
    </div>
  );
}
