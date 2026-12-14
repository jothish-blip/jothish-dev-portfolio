"use client";

import { motion } from "framer-motion";

export default function SectionDividerSpark({
  accentVar = "var(--accent-hero)",
}: {
  accentVar?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="relative w-full h-px overflow-hidden bg-surface/60 pointer-events-none"
    >
      <motion.div
        initial={{ x: "-35%", opacity: 0.2 }}
        animate={{
          x: ["-35%", "95%"],
          opacity: [0.18, 0.92, 0.32, 0.92, 0.18],
        }}
        transition={{
          x: {
            duration: 6.2,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          },
          opacity: {
            duration: 4.8,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          },
        }}
        className="absolute inset-y-0 left-0 w-2/5 max-w-lg"
        style={{
          background: `linear-gradient(90deg, transparent, ${accentVar}, transparent)`,
          boxShadow: `0 0 12px ${accentVar}`,
        }}
      />
    </div>
  );
}
