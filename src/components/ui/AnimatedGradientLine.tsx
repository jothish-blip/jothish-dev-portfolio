"use client";

import styles from "./SignalLine.module.css";
import { useInView } from "framer-motion";
import { useRef } from "react";

interface AnimatedGradientLineProps {
  className?: string;
  gradient?: string;
  glowColor?: string;
  duration?: number;
  heightClass?: string;
}

export default function AnimatedGradientLine({
  className = "w-full",
  gradient = "linear-gradient(90deg, transparent, var(--accent-hero), var(--accent-projects), var(--accent-contact), transparent)",
  glowColor = "var(--accent-hero)",
  duration = 5.5,
  heightClass = "h-px",
}: AnimatedGradientLineProps) {
  const line = useRef<HTMLDivElement>(null);
  const visible = useInView(line);
  return (
    <div
      ref={line}
      aria-hidden="true"
      className={`relative overflow-hidden bg-surface/40 pointer-events-none ${heightClass} ${className}`}
    >
      <div
        className={`${styles.gradient} absolute inset-y-0 left-0 w-[60%]`}
        style={{
          animationPlayState: visible ? "running" : "paused",
          animationDuration: `${duration}s, ${duration * 0.9}s`,
          background: gradient,
          boxShadow: `0 0 10px ${glowColor}`,
        }}
      />
    </div>
  );
}
