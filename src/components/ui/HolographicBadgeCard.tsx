"use client";

import { ReactNode, useEffect, useState } from "react";
import Tilt from "react-parallax-tilt";

interface HolographicBadgeCardProps {
  children: ReactNode;
  className?: string;
}

export default function HolographicBadgeCard({
  children,
  className = "",
}: HolographicBadgeCardProps) {
  const [enable3D, setEnable3D] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  useEffect(() => {
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnable3D(canHover && !reduced);
  }, []);

  const content = (
    <div
      onMouseMove={(e) => {
        if (!enable3D) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setSpot({ x, y, active: true });
      }}
      onMouseLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      className={`relative overflow-hidden rounded-md ${className}`}
    >
      {/* Prismatic foil holographic sheen tracking pointer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300 mix-blend-color-dodge dark:mix-blend-screen"
        style={{
          opacity: spot.active ? 0.34 : 0,
          background: `radial-gradient(240px circle at ${spot.x}% ${spot.y}%, rgba(56,189,248,0.45), rgba(168,85,247,0.28) 38%, rgba(52,211,153,0.2) 64%, transparent 80%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 0.22 : 0,
          background: `linear-gradient(${Math.round((spot.x - 50) * 1.4 + 125)}deg, transparent 25%, rgba(255,255,255,0.4) 48%, transparent 72%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );

  if (!enable3D) return content;

  return (
    <Tilt
      tiltMaxAngleX={8}
      tiltMaxAngleY={8}
      perspective={950}
      scale={1.02}
      transitionSpeed={400}
      glareEnable={true}
      glareMaxOpacity={0.14}
      glareColor="#38bdf8"
      glareBorderRadius="0.375rem"
    >
      {content}
    </Tilt>
  );
}
