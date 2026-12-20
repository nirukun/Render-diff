"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

type SimulatorMode = "healthy" | "shader-bug" | "perf-regression";

const MODE_INFO: Record<SimulatorMode, {
  label: string;
  mismatch: string;
  frameMs: string;
  passed: boolean;
  command: string;
  icon: "pass" | "fail" | "warn";
}> = {
  healthy: {
    label: "Baseline Match",
    mismatch: "0.00%",
    frameMs: "16.2ms",
    passed: true,
    command: "exit 0 — diff 0.00% ≤ 0.5% | frame 16.2ms ≤ 20ms",
    icon: "pass",
  },
  "shader-bug": {
    label: "Shader Uniform Bug",
    mismatch: "38.42%",
    frameMs: "16.4ms",
    passed: false,
    command: "exit 1 — diff 38.42% > 0.5% (regression in diff.png)",
    icon: "fail",
  },
  "perf-regression": {
    label: "3× Frame-Time Spike",
    mismatch: "0.04%",
    frameMs: "49.8ms",
    passed: false,
    command: "exit 1 — frame 49.8ms > 20ms max-frame-ms",
    icon: "warn",
  },
};

export function LiveDiffSimulator() {
  const [mode, setMode] = useState<SimulatorMode>("healthy");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setIsReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let angle = 0.6;
    let frameCount = 0;
    let lastFrameTime = performance.now();
    const frameTimes: number[] = [];

    const render = () => {
      const now = performance.now();
      const delta = now - lastFrameTime;
      lastFrameTime = now;
      frameTimes.push(delta);
      if (frameTimes.length > 60) frameTimes.shift();

      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = "#060010";
      ctx.fillRect(0, 0, w, h);

      // Subtle technical grid
      ctx.strokeStyle = "rgba(255,255,255,0.03)";
      ctx.lineWidth = 1;
      const gridSize = 28;
      for (let x = 0; x < w; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const cx = w / 2;
      const cy = h / 2;
      const radius = 78;

      // Rotating wireframe cube projection
      const pts: Array<[number, number, number]> = [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
      ];

      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const cosB = Math.cos(angle * 0.7);
      const sinB = Math.sin(angle * 0.7);

      const projected = pts.map(([px, py, pz]) => {
        const x1 = px * cosA - pz * sinA;
        const z1 = pz * cosA + px * sinA;
        const y2 = py * cosB - z1 * sinB;
        const z2 = z1 * cosB + py * sinB;
        const scale = 2.6 / (3.8 - z2);
        return [cx + x1 * radius * scale, cy + y2 * radius * scale] as [number, number];
      });

      const faces = [
        [0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4],
        [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4],
      ];

      faces.forEach((face, idx) => {
        ctx.beginPath();
        face.forEach((vi, i) => {
          const [x, y] = projected[vi]!;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();

        // Color based on mode
        if (mode === "shader-bug") {
          ctx.fillStyle = idx % 2 === 0 ? "rgba(255, 68, 68, 0.35)" : "rgba(239, 44, 44, 0.25)";
          ctx.strokeStyle = "#FF4444";
        } else if (mode === "perf-regression") {
          ctx.fillStyle = "rgba(255, 184, 0, 0.22)";
          ctx.strokeStyle = "#FFB800";
        } else {
          ctx.fillStyle = "rgba(0, 229, 255, 0.18)";
          ctx.strokeStyle = "#00E5FF";
        }
        ctx.lineWidth = 1.75;
        ctx.fill();
        ctx.stroke();
      });

      // Pixel-diff red overlay band when shader-bug is active
      if (mode === "shader-bug") {
        ctx.fillStyle = "rgba(255, 0, 0, 0.22)";
        ctx.fillRect(cx - 88, cy - 66, 176, 132);
        ctx.strokeStyle = "rgba(255, 60, 60, 0.85)";
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(cx - 88, cy - 66, 176, 132);
        ctx.setLineDash([]);
      }

      // Perf regression - faster rotation to simulate load
      const speed = isReducedMotion ? 0 : (mode === "perf-regression" ? 0.004 : 0.015);
      angle += speed;
      frameCount++;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [mode, isReducedMotion]);

  const info = MODE_INFO[mode];

  return (
    <motion.div
      className="relative rounded-xl border border-border bg-bg-elevated overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {/* Terminal header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-bg-surface">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-2 font-mono text-xs text-fg-subtle">
            render-diff check --threshold 0.5 --max-frame-ms 20
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-fg-subtle">60 FPS target</span>
        </div>
      </div>

      {/* Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={640}
          height={360}
          className="w-full h-[320px] sm:h-[360px] block"
        />

        {/* Status badge overlay */}
        <div className="absolute top-3 right-3 flex items-center gap-2 rounded-md bg-bg/90 backdrop-blur px-3 py-1.5 border border-border text-xs font-mono">
          {info.icon === "pass" && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          {info.icon === "fail" && <XCircle className="w-4 h-4 text-red-400" />}
          {info.icon === "warn" && <AlertTriangle className="w-4 h-4 text-amber-400" />}
          <span className={cn(
            "font-medium",
            info.icon === "pass" && "text-emerald-300",
            info.icon === "fail" && "text-red-300",
            info.icon === "warn" && "text-amber-300"
          )}>
            {info.label}
          </span>
        </div>
      </div>

      {/* Mode switcher */}
      <div className="px-4 py-3 border-t border-border bg-bg-surface flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Simulation mode">
          {(
            [
              ["healthy", "Healthy"],
              ["shader-bug", "Break Shader"],
              ["perf-regression", "Slow Frame"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={mode === key}
              onClick={() => setMode(key)}
              className={cn(
                "px-3 py-1.5 rounded text-sm font-medium transition-all duration-200",
                mode === key
                  ? "bg-gradient-to-r from-accent-cyan to-accent-violet text-bg font-semibold shadow-glow-cyan"
                  : "bg-bg text-fg-muted hover:bg-bg-surface hover:text-fg border border-border"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 font-mono text-xs">
          <span className="text-fg-subtle">
            diff:{" "}
            <strong className={cn(
              info.icon === "pass" && "text-emerald-300",
              info.icon !== "pass" && "text-red-300"
            )}>
              {info.mismatch}
            </strong>
          </span>
          <span className="text-fg-subtle">
            avg:{" "}
            <strong className={cn(
              info.icon === "warn" && "text-amber-300",
              info.icon !== "warn" && "text-emerald-300"
            )}>
              {info.frameMs}
            </strong>
          </span>
        </div>
      </div>

      {/* CLI output footer */}
      <div className="px-4 py-2 bg-bg/50 border-t border-border/50 font-mono text-[11px] text-fg-subtle">
        $ {info.command}
      </div>
    </motion.div>
  );
}