"use client";

import { useEffect, useRef } from "react";

const SYMBOLS = ["{ }", "</>", "=>", "git", "01", "λ", "[ ]", "//", "&&", "::", "fn()", "*"];
const COLORS_DARK = ["#3B82F6", "#10B981", "#F59E0B", "#FF5500", "#8B5CF6", "#9CA3AF"];
const COLORS_LIGHT = ["#2563EB", "#059669", "#D97706", "#EA580C", "#7C3AED", "#64748B"];

interface GlyphParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  angle: number;
  vAngle: number;
  text: string;
  size: number;
  colorIdx: number;
  scale: number;
}

export default function VoxelCore() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: GlyphParticle[] = [];
    const count = Math.min(28, Math.floor((width * height) / 48000));

    for (let i = 0; i < count; i++) {
      const baseVx = (Math.random() - 0.5) * 0.28;
      const baseVy = (Math.random() - 0.5) * 0.28;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: baseVx,
        vy: baseVy,
        baseVx,
        baseVy,
        angle: (Math.random() - 0.5) * 0.4,
        vAngle: (Math.random() - 0.5) * 0.004,
        text: SYMBOLS[i % SYMBOLS.length],
        size: 15 + Math.floor(Math.random() * 10),
        colorIdx: i % COLORS_DARK.length,
        scale: 1,
      });
    }

    const mouse = { x: -9999, y: -9999 };

    function onMouseMove(e: MouseEvent) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }

    function onClick(e: MouseEvent) {
      for (const p of particles) {
        const dx = p.x - e.clientX;
        const dy = p.y - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          const force = (140 - dist) / 140;
          p.vx += (dx / (dist || 1)) * force * 6;
          p.vy += (dy / (dist || 1)) * force * 6;
          p.vAngle += (Math.random() - 0.5) * 0.18;
          p.scale = 1.45;
        }
      }
    }

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("click", onClick);

    let frameId: number;

    function render() {
      frameId = requestAnimationFrame(render);
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.getAttribute("data-theme") !== "light";
      const palette = isDark ? COLORS_DARK : COLORS_LIGHT;

      for (const p of particles) {
        // Gentle magnetic cursor repulsion (JSR-style tactile scatter)
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 120 && dist > 0) {
          const push = ((120 - dist) / 120) * 0.35;
          p.vx += (dx / dist) * push;
          p.vy += (dy / dist) * push;
        }

        // Smoothly damp velocity back to calm ambient drift
        p.vx += (p.baseVx - p.vx) * 0.03;
        p.vy += (p.baseVy - p.vy) * 0.03;
        p.vAngle *= 0.96;
        p.scale += (1 - p.scale) * 0.08;

        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.vAngle;

        // Wrap around viewport edges seamlessly
        if (p.x < -40) p.x = width + 40;
        if (p.x > width + 40) p.x = -40;
        if (p.y < -40) p.y = height + 40;
        if (p.y > height + 40) p.y = -40;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(p.scale, p.scale);

        // Subtle JSR-style pixel/code badge
        ctx.font = `600 ${p.size}px "JetBrains Mono", monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.globalAlpha = dist < 120 ? 0.65 : 0.22;
        ctx.fillStyle = palette[p.colorIdx];
        ctx.fillText(p.text, 0, 0);

        ctx.restore();
      }
    }
    render();

    function onResize() {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}
