"use client";

import { useEffect, useRef } from "react";

import { visibleAnimation } from "./visibleAnimation";

interface Node3D {
  x: number;
  y: number;
  z: number;
  isHub?: boolean;
  label?: string;
}

interface Arc {
  from: number;
  to: number;
  progress: number;
  speed: number;
}

const HUB_LABELS = ["10.10.10.10", "UFW:DROP", "ED25519", "SIEM", "10.10.10.4", "AUDITD"];

function generateSphereNodes(count: number): Node3D[] {
  const nodes: Node3D[] = [];
  const goldenRatio = (1 + Math.sqrt(5)) / 2;

  for (let i = 0; i < count; i++) {
    const theta = (2 * Math.PI * i) / goldenRatio;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    const x = Math.cos(theta) * Math.sin(phi);
    const y = Math.cos(phi);
    const z = Math.sin(theta) * Math.sin(phi);
    const isHub = i % 7 === 0 && nodes.filter((n) => n.isHub).length < HUB_LABELS.length;
    nodes.push({
      x,
      y,
      z,
      isHub,
      label: isHub ? HUB_LABELS[nodes.filter((n) => n.isHub).length] : undefined,
    });
  }
  return nodes;
}

function parseCssColorToRgb(raw: string): string {
  const value = raw.trim();
  if (value.startsWith("#")) {
    const hex = value.slice(1);
    const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
    const n = parseInt(full, 16);
    if (!Number.isNaN(n)) {
      return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
    }
  }
  const rgbMatch = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (rgbMatch) {
    return `${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}`;
  }
  return "99, 102, 241";
}

export default function HeroThreatGlobe({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const nodes = generateSphereNodes(42);
    const hubIndices = nodes
      .map((n, idx) => (n.isHub ? idx : -1))
      .filter((idx) => idx !== -1);

    // Precompute neighbor edges for clean geodesic wireframe feel
    const edges: [number, number][] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dz = nodes[i].z - nodes[j].z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < 0.56) {
          edges.push([i, j]);
        }
      }
    }

    const arcs: Arc[] = hubIndices.map((fromIdx, k) => ({
      from: fromIdx,
      to: hubIndices[(k + 2) % hubIndices.length] ?? 0,
      progress: (k * 0.27) % 1,
      speed: 0.0045 + (k % 3) * 0.0018,
    }));

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rotY = 0.4;
    const rotX = 0.24;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width || 460;
      height = rect.height || 460;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      targetTiltY = nx * 0.35;
      targetTiltX = ny * 0.25;
    };
    const rotatePoint = (p: Node3D, rx: number, ry: number) => {
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.z * cosY + p.x * sinY;

      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = z1 * cosX + p.y * sinX;

      return { x: x1, y: y2, z: z2 };
    };

    let accentRgb = "";
    let baseAlpha = 1;
    const updateTheme = () => {
      const accentRaw = getComputedStyle(document.documentElement).getPropertyValue("--accent-hero") || "#6366f1";
      accentRgb = parseCssColorToRgb(accentRaw);
      const isDark = document.documentElement.classList.contains("dark");
      baseAlpha = isDark ? 1 : 0.88;

    };

    const drawFrame = (steps: number) => {
      ctx.clearRect(0, 0, width, height);

      const radius = Math.min(width, height) * 0.355;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const fov = 3.1;

      if (steps > 0) {
        rotY += 0.0022 * steps;
        currentTiltX += (targetTiltX - currentTiltX) * (1 - 0.95 ** steps);
        currentTiltY += (targetTiltY - currentTiltY) * (1 - 0.95 ** steps);
      }

      const rx = rotX + currentTiltX;
      const ry = rotY + currentTiltY;

      // Project all nodes
      const projected = nodes.map((n) => {
        const r = rotatePoint(n, rx, ry);
        const perspective = fov / (fov - r.z);
        return {
          ...r,
          sx: cx + r.x * radius * perspective,
          sy: cy + r.y * radius * perspective,
          scale: perspective,
          isHub: n.isHub,
          label: n.label,
        };
      });

      // Outer subtle orbital ring
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.18, radius * 0.34, -0.22 + currentTiltX * 0.4, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${accentRgb}, ${0.18 * baseAlpha})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.stroke();
      ctx.restore();

      // Secondary orthogonal orbital ring
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.1, radius * 0.28, 0.42 - currentTiltY * 0.4, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${accentRgb}, ${0.12 * baseAlpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Satellites follow the existing tilted rings, scaling as they approach.
      for (const outer of [true, false]) {
        const phase = rotY * (outer ? 5 : -7);
        const depth = (Math.sin(phase) + 1) / 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(outer ? -0.22 + currentTiltX * 0.4 : 0.42 - currentTiltY * 0.4);
        ctx.translate(radius * (outer ? 1.18 : 1.1) * Math.cos(phase),
          radius * (outer ? 0.34 : 0.28) * Math.sin(phase));
        ctx.rotate(phase);
        const size = 2 + depth * 2;
        ctx.fillStyle = `rgba(${accentRgb}, ${0.4 + depth * 0.6})`;
        ctx.fillRect(-size, -size, size * 2, size * 2);
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.arc(0, 0, size * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw mesh edges with depth attenuation
      for (const [i, j] of edges) {
        const a = projected[i];
        const b = projected[j];
        const avgZ = (a.z + b.z) * 0.5;
        const alpha = Math.max(0.03, ((avgZ + 1) * 0.5) * 0.26) * baseAlpha;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.strokeStyle = `rgba(${accentRgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = avgZ > 0.2 ? 1 : 0.65;
        ctx.stroke();
      }

      // Draw animated telemetry packet arcs between hubs
      for (const arc of arcs) {
        if (steps > 0) {
          arc.progress = (arc.progress + arc.speed * steps) % 1;
        }
        const a = projected[arc.from];
        const b = projected[arc.to];
        const midX = (a.sx + b.sx) * 0.5;
        const midY = (a.sy + b.sy) * 0.5;
        const dx = midX - cx;
        const dy = midY - cy;
        const ctrlX = cx + dx * 1.55;
        const ctrlY = cy + dy * 1.55;

        const avgZ = (a.z + b.z) * 0.5;
        if (avgZ > -0.35) {
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.quadraticCurveTo(ctrlX, ctrlY, b.sx, b.sy);
          ctx.strokeStyle = `rgba(${accentRgb}, ${(0.22 * baseAlpha).toFixed(3)})`;
          ctx.lineWidth = 1.15;
          ctx.stroke();

          // Traveling glowing packet dot along quadratic curve
          const t = arc.progress;
          const inv = 1 - t;
          const px = inv * inv * a.sx + 2 * inv * t * ctrlX + t * t * b.sx;
          const py = inv * inv * a.sy + 2 * inv * t * ctrlY + t * t * b.sy;

          ctx.beginPath();
          ctx.arc(px, py, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${accentRgb}, ${(0.95 * baseAlpha).toFixed(3)})`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(px, py, 6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${accentRgb}, ${(0.22 * baseAlpha).toFixed(3)})`;
          ctx.fill();
        }
      }

      // Draw 3D nodes & foreground telemetry tags
      const sorted = [...projected].sort((a, b) => a.z - b.z);
      for (const p of sorted) {
        const depthNorm = (p.z + 1) * 0.5;
        const alpha = (0.14 + depthNorm * 0.78) * baseAlpha;
        const r = (p.isHub ? 2.7 : 1.45) * p.scale;

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${accentRgb}, ${alpha.toFixed(3)})`;
        ctx.fill();

        if (p.isHub && p.z > 0.28 && p.label) {
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r + 4, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${accentRgb}, ${(0.3 * depthNorm * baseAlpha).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();

          ctx.font = "9px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.fillStyle = `rgba(${accentRgb}, ${(0.72 * depthNorm * baseAlpha).toFixed(3)})`;
          ctx.fillText(p.label, p.sx + 8, p.sy + 3);
        }
      }
    };

    const stop = visibleAnimation(canvas, drawFrame, updateSize, updateTheme, handleMouseMove);
    return stop;
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
