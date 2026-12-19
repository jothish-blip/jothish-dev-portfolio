"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef, useEffect, useState } from "react";
import s from "./ProjectCover.module.css";

const Highlights = dynamic(() => import("./CoverSequence"), { ssr: false });

export default function ProjectCover({
  id,
  poster,
  active = true,
}: {
  id: string;
  poster: string;
  active?: boolean;
}) {
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || !active) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const update = () => {
      const running = visible && !document.hidden && !motion.matches;
      if (running) setStarted(true);
      node.toggleAttribute("data-running", running);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.28;
        update();
      },
      { threshold: [0, 0.28] },
    );
    observer.observe(node);
    const target =
      node.closest("a,button,article,.independent-card,.carousel-card") ?? node;
    const replay = () => {
      if (!node.hasAttribute("data-running")) return;
      const animations = node.getAnimations({ subtree: true });
      if (animations.every((animation) => animation.playState === "finished")) {
        animations.forEach((animation) => {
          animation.currentTime = 0;
          animation.play();
        });
      }
    };
    target.addEventListener("pointerenter", replay);
    target.addEventListener("focusin", replay);
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      node.removeAttribute("data-running");
      target.removeEventListener("pointerenter", replay);
      target.removeEventListener("focusin", replay);
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", update);
    };
  }, [active, id]);
  return (
    <span ref={ref} aria-hidden="true" className={s.frame}>
      <span className={s.scene}>
        <Image
          src={poster}
          alt=""
          fill
          sizes="(max-width: 760px) 96vw, 720px"
          className="object-contain"
        />
        {active && started && <Highlights id={id} />}
      </span>
    </span>
  );
}
