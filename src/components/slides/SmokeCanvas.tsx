"use client";

import * as React from "react";

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  warm: boolean;
  phase: number;
}

/**
 * Real-time procedural volumetric smoke plumes (Obsidian slate + restrained ember mist).
 * Zero external textures; respects prefers-reduced-motion.
 */
export function SmokeCanvas({
  intensity = "high",
  className = "",
}: {
  intensity?: "high" | "ambient";
  className?: string;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const count = intensity === "high" ? 28 : 14;
    const puffs: SmokePuff[] = Array.from({ length: count }).map((_, i) => ({
      x: (i / count) * width + (Math.random() - 0.5) * 200,
      y: height * (0.25 + Math.random() * 0.7),
      vx: (Math.random() - 0.35) * (intensity === "high" ? 0.55 : 0.25),
      vy: -0.18 - Math.random() * (intensity === "high" ? 0.45 : 0.2),
      radius: (intensity === "high" ? 180 : 220) + Math.random() * 210,
      alpha: (intensity === "high" ? 0.08 : 0.038) + Math.random() * 0.05,
      warm: i % 5 === 0,
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let frame = 0;

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      for (const p of puffs) {
        if (!reducedMotion) {
          p.x += p.vx + Math.sin(frame * 0.008 + p.phase) * 0.25;
          p.y += p.vy;
          if (p.y < -p.radius) {
            p.y = height + p.radius * 0.6;
            p.x = Math.random() * width;
          }
          if (p.x < -p.radius) p.x = width + p.radius;
          if (p.x > width + p.radius) p.x = -p.radius;
        }

        const grad = ctx.createRadialGradient(p.x, p.y, 12, p.x, p.y, p.radius);
        if (p.warm) {
          grad.addColorStop(0, `rgba(240, 94, 41, ${p.alpha * 0.72})`);
          grad.addColorStop(0.45, `rgba(180, 68, 30, ${p.alpha * 0.25})`);
          grad.addColorStop(1, "rgba(11, 12, 13, 0)");
        } else {
          grad.addColorStop(0, `rgba(195, 200, 210, ${p.alpha})`);
          grad.addColorStop(0.5, `rgba(90, 96, 108, ${p.alpha * 0.35})`);
          grad.addColorStop(1, "rgba(11, 12, 13, 0)");
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none fixed inset-0 w-full h-full ${className}`}
      aria-hidden="true"
    />
  );
}
