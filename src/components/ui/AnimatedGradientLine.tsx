"use client";

import { motion } from "framer-motion";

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
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden bg-surface/40 pointer-events-none ${heightClass} ${className}`}
    >
      <motion.div
        animate={{
          x: ["-45%", "65%"],
          opacity: [0.22, 0.95, 0.35, 0.95, 0.22],
        }}
        transition={{
          x: {
            duration,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          },
          opacity: {
            duration: duration * 0.9,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          },
        }}
        className="absolute inset-y-0 left-0 w-[60%]"
        style={{
          background: gradient,
          boxShadow: `0 0 10px ${glowColor}`,
        }}
      />
    </div>
  );
}
