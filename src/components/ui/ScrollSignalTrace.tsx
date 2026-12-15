"use client";

import { motion, useScroll, type MotionValue } from "framer-motion";
import { destinations, jumpToSection } from "./portfolioNavigation";

type Node = typeof destinations[number];

export default function ScrollSignalTrace({ nodes, active, progress }: {
  nodes: Node[];
  active: Node;
  progress: MotionValue<number>;
}) {
  const { scrollYProgress } = useScroll();
  const glow = { backgroundColor: active.color, boxShadow: `0 0 9px ${active.color}` };
  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 h-[2px] z-[101] origin-left pointer-events-none"
        style={{ ...glow, scaleX: scrollYProgress }}
      />
      <nav aria-label="Portfolio sections"
        className="fixed right-0 xl:right-2 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col items-center select-none">
        <span aria-hidden="true" className="pointer-events-none absolute bottom-full mb-1 right-2 flex items-center gap-2 rounded border border-surface bg-background/95 px-2 py-1 text-[10px] font-mono uppercase tracking-wider whitespace-nowrap">
          <span className="size-1.5 rounded-full motion-safe:animate-pulse" style={glow} />
          {active.title}
        </span>
        <div className="relative">
          <div aria-hidden="true" className="absolute left-1/2 inset-y-[calc(50%/var(--total))] -translate-x-1/2 w-px bg-muted/40 pointer-events-none"
            style={{ "--total": Math.max(1,nodes.length) } as React.CSSProperties}>
            <motion.div className="absolute inset-0 origin-top" style={{ ...glow, scaleY: progress }}>
              <span className="absolute bottom-0 -left-px w-[3px] h-3 rounded-full" style={glow} />
            </motion.div>
          </div>
          {nodes.map(node => (
            <a key={node.id} href={`#${node.id}`} aria-label={`Jump to ${node.title}`}
              aria-current={active === node ? "location" : undefined}
              onClick={event => {
                if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                event.preventDefault();
                jumpToSection(node.id);
              }}
              className="group relative flex items-center justify-center w-8 h-[clamp(26px,5vh,40px)] rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-400">
              <span className="absolute right-full whitespace-nowrap text-[11px] font-mono tracking-wide uppercase rounded border border-surface bg-background px-2 py-1 shadow-md opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity pointer-events-none">
                {node.title}
              </span>
              <span className={`rounded-full transition-transform group-hover:scale-125 group-focus-visible:scale-125 ${active === node ? "size-3 ring-2 ring-background" : "size-2 border border-muted bg-background"}`}
                style={active === node ? glow : undefined} />
            </a>
          ))}
        </div>
      </nav>
    </>
  );
}
