"use client";

import { ReactNode, useEffect, useState } from "react";
import Tilt from "react-parallax-tilt";

interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  glareColor?: string;
  maxTilt?: number;
  scale?: number;
}

export default function TiltCard3D({
  children,
  className = "",
  glareColor = "#818cf8",
  maxTilt = 4,
  scale = 1.012,
}: TiltCard3DProps) {
  const [enableTilt, setEnableTilt] = useState(false);

  useEffect(() => {
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnableTilt(canHover && !reducedMotion);
  }, []);

  if (!enableTilt) {
    return <div className={className}>{children}</div>;
  }

  return (
    <Tilt
      tiltMaxAngleX={maxTilt}
      tiltMaxAngleY={maxTilt}
      perspective={1100}
      scale={scale}
      transitionSpeed={450}
      glareEnable={true}
      glareMaxOpacity={0.08}
      glareColor={glareColor}
      glarePosition="all"
      glareBorderRadius="0.5rem"
      className={className}
    >
      {children}
    </Tilt>
  );
}
