"use client";

import { useEffect, useRef } from "react";

import { visibleAnimation } from "./visibleAnimation";

interface StarParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  size: number;
}

function parseColorRgb(raw: string): string {
  const val = raw.trim();
  if (val.startsWith("#")) {
    const hex = val.slice(1);
    const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
    const n = parseInt(full, 16);
    if (!Number.isNaN(n)) return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  }
  const match = val.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (match) return `${match[1]}, ${match[2]}, ${match[3]}`;
  return "244, 63, 94";
}

export default function ContactStarfield({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles: StarParticle[] = Array.from({ length: 54 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.25 + Math.random() * 0.75,
      vx: (Math.random() - 0.5) * 0.00028,
      vy: (Math.random() - 0.5) * 0.00028,
      size: 0.9 + Math.random() * 1.4,
    }));

    let width = 0;
    let height = 0;
    let pointerX = -9999;
    let pointerY = -9999;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = rect.width || 900;
      height = rect.height || 520;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    };
    const handleLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    let rgb = "";
    let alphaMul = 1;
    const updateTheme = () => {
      const accentRaw =
        getComputedStyle(document.documentElement).getPropertyValue("--accent-contact") || "#f43f5e";
      rgb = parseColorRgb(accentRaw);
      const isDark = document.documentElement.classList.contains("dark");
      alphaMul = isDark ? 1 : 0.72;

    };

    const render = (steps: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (steps > 0) {
          p.x = (p.x + p.vx * steps + 1) % 1;
          p.y = (p.y + p.vy * steps + 1) % 1;
        }

        let px = p.x * width;
        let py = p.y * height;

        // Gentle cursor parting repulsion
        const dx = px - pointerX;
        const dy = py - pointerY;
        const dist = Math.hypot(dx, dy);
        if (steps > 0 && dist > 1 && dist < 130) {
          const push = ((130 - dist) / 130) * 18 * p.z;
          px += (dx / dist) * push;
          py += (dy / dist) * push;
        }

        const alpha = (0.16 + p.z * 0.45) * alphaMul;
        const radius = p.size * (0.7 + p.z * 0.65);

        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // Faint constellation lines between close foreground stars
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const ax = particles[i].x * width;
          const ay = particles[i].y * height;
          const bx = particles[j].x * width;
          const by = particles[j].y * height;
          const distanceSq = (ax - bx) ** 2 + (ay - by) ** 2;
          if (distanceSq < 95 ** 2) {
            const d = Math.sqrt(distanceSq);
            const lineAlpha = (1 - d / 95) * 0.08 * alphaMul;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.strokeStyle = `rgba(${rgb}, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }
    };

    const stop = visibleAnimation(canvas, render, resize, updateTheme, handleMove, 2200);
    window.addEventListener("mouseleave", handleLeave);
    return () => {
      stop();
      window.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
