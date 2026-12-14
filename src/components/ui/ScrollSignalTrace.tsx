"use client";

import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useState } from "react";

const TRACE_NODES = [
  { id: "hero", label: "PERIMETER", color: "var(--accent-hero)" },
  { id: "about", label: "INTEL", color: "var(--accent-about)" },
  { id: "independent-projects", label: "FLAGSHIP", color: "var(--accent-projects)" },
  { id: "projects", label: "CASEFILES", color: "var(--accent-projects)" },
  { id: "skills", label: "ARMORY", color: "var(--accent-skills)" },
  { id: "terminal", label: "SHELL", color: "var(--accent-terminal)" },
  { id: "contact", label: "UPLINK", color: "var(--accent-contact)" },
];

export default function ScrollSignalTrace() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });
  const packetTop = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  const [activeId, setActiveId] = useState("hero");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0 }
    );

    TRACE_NODES.forEach((node) => {
      const el = document.getElementById(node.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const activeNode = TRACE_NODES.find((n) => n.id === activeId) || TRACE_NODES[0];

  return (
    <>
      {/* Top End-to-End Micro Packet Progress Beam */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] origin-left pointer-events-none"
        style={{
          scaleX: smoothProgress,
          backgroundColor: activeNode.color,
          boxShadow: `0 0 12px ${activeNode.color}`,
        }}
      />

      {/* Right-Edge Telemetry Signal Trace Scrollbar (Adapts per section) */}
      <aside
        aria-label="Section scroll tracker"
        className="fixed right-4 lg:right-6 top-1/2 -translate-y-1/2 z-30 hidden md:flex flex-col items-end select-none"
      >
        <div className="mb-3 flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.28em] text-muted/80 pointer-events-none">
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: activeNode.color }}
          />
          <span style={{ color: activeNode.color }}>{activeNode.label}</span>
        </div>

        <div className="relative h-56 w-6 flex flex-col justify-between items-end py-1">
          {/* Base rail */}
          <div className="pointer-events-none absolute top-0 bottom-0 right-[5px] w-px bg-surface-strong/50" />

          {/* Filled beam */}
          <motion.div
            className="pointer-events-none absolute top-0 right-[5px] w-px origin-top"
            style={{
              height: packetTop,
              backgroundColor: activeNode.color,
              boxShadow: `0 0 8px ${activeNode.color}`,
            }}
          />

          {/* Moving packet pulse head */}
          <motion.div
            className="pointer-events-none absolute right-[2.5px] -translate-y-1/2 w-[6px] h-[6px] rounded-full"
            style={{
              top: packetTop,
              backgroundColor: activeNode.color,
              boxShadow: `0 0 10px ${activeNode.color}`,
            }}
          />

          {/* Section node ticks */}
          {TRACE_NODES.map((node) => {
            const isActive = node.id === activeId;
            return (
              <button
                key={node.id}
                type="button"
                suppressHydrationWarning
                aria-label={`Jump to ${node.label}`}
                onClick={() => {
                  const target = document.getElementById(node.id);
                  if (target) {
                    const y = target.getBoundingClientRect().top + window.scrollY - 90;
                    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
                  }
                }}
                className="group/tick relative flex items-center justify-end pr-[1px] py-1 cursor-pointer focus:outline-none"
              >
                <span className="mr-2 font-mono text-[7px] uppercase tracking-[0.22em] text-muted opacity-0 group-hover/tick:opacity-100 transition-opacity pointer-events-none">
                  {node.label}
                </span>
                <div
                  className={`h-[3px] transition-all duration-300 rounded-full ${
                    isActive ? "w-3" : "w-1.5 bg-surface-strong/70 group-hover/tick:w-2.5 group-hover/tick:bg-muted"
                  }`}
                  style={
                    isActive
                      ? { backgroundColor: node.color, boxShadow: `0 0 6px ${node.color}` }
                      : undefined
                  }
                />
              </button>
            );
          })}
        </div>
      </aside>
    </>
  );
}
