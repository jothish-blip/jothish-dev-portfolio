"use client";

import styles from "./SignalLine.module.css";
import { useInView } from "framer-motion";
import { useRef } from "react";

export default function SectionDividerSpark({
  accentVar = "var(--accent-hero)",
}: {
  accentVar?: string;
}) {
  const line = useRef<HTMLDivElement>(null);
  const visible = useInView(line);
  return (
    <div
      ref={line}
      aria-hidden="true"
      className="relative w-full h-px overflow-hidden bg-surface/60 pointer-events-none"
    >
      <div
        className={`${styles.spark} absolute inset-y-0 left-0 w-2/5 max-w-lg`}
        style={{
          animationPlayState: visible ? "running" : "paused",
          background: `linear-gradient(90deg, transparent, ${accentVar}, transparent)`,
          boxShadow: `0 0 12px ${accentVar}`,
        }}
      />
    </div>
  );
}
