"use client";

import { useEffect, useRef, useMemo } from "react";
import { cn } from "@/lib/utils";

interface GridParticlesProps {
  className?: string;
  rows?: number;
  cols?: number;
  particleSize?: number;
  color?: string;
  opacity?: number;
  animate?: boolean;
  speed?: number;
}

export function GridParticles({
  className = "",
  rows = 20,
  cols = 30,
  particleSize = 2,
  color = "#00F0E0",
  opacity = 0.3,
  animate = true,
  speed = 1,
}: GridParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const timeRef = useRef(0);

  const parsedColor = useMemo(() => {
    const hex = color.replace("#", "");
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
    };
  }, [color]);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    const cellWidth = width / cols;
    const cellHeight = height / rows;

    timeRef.current += 0.01 * speed;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * cellWidth + cellWidth / 2;
        const y = row * cellHeight + cellHeight / 2;

        // Add subtle wave animation
        const waveOffset = animate
          ? Math.sin(timeRef.current + row * 0.3 + col * 0.2) * 3
          : 0;

        const particleX = x + waveOffset;
        const particleY = y + Math.cos(timeRef.current + row * 0.2 + col * 0.3) * 2;

        // Vary opacity based on position
        const distFromCenter = Math.sqrt(
          Math.pow((col - cols / 2) / (cols / 2), 2) +
            Math.pow((row - rows / 2) / (rows / 2), 2)
        );
        const particleOpacity = opacity * (1 - distFromCenter * 0.5);

        if (particleOpacity > 0) {
          ctx.beginPath();
          ctx.arc(particleX, particleY, particleSize, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${parsedColor.r}, ${parsedColor.g}, ${parsedColor.b}, ${particleOpacity})`;
          ctx.fill();
        }

        // Draw subtle connections to neighbors
        if (col < cols - 1) {
          const nextX = (col + 1) * cellWidth + cellWidth / 2;
          const nextY = row * cellHeight + cellHeight / 2;
          const nextWaveOffset = animate
            ? Math.sin(timeRef.current + row * 0.3 + (col + 1) * 0.2) * 3
            : 0;

          ctx.beginPath();
          ctx.moveTo(particleX, particleY);
          ctx.lineTo(nextX + nextWaveOffset, nextY);
          ctx.strokeStyle = `rgba(${parsedColor.r}, ${parsedColor.g}, ${parsedColor.b}, ${particleOpacity * 0.3})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }

        if (row < rows - 1) {
          const nextX = col * cellWidth + cellWidth / 2;
          const nextY = (row + 1) * cellHeight + cellHeight / 2;
          const nextWaveOffset = animate
            ? Math.sin(timeRef.current + (row + 1) * 0.3 + col * 0.2) * 3
            : 0;

          ctx.beginPath();
          ctx.moveTo(particleX, particleY);
          ctx.lineTo(nextX, nextY + nextWaveOffset);
          ctx.strokeStyle = `rgba(${parsedColor.r}, ${parsedColor.g}, ${parsedColor.b}, ${particleOpacity * 0.3})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    animationRef.current = requestAnimationFrame(draw);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
    };

    resize();
    window.addEventListener("resize", resize);

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [rows, cols, particleSize, color, opacity, animate, speed]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("absolute inset-0 w-full h-full pointer-events-none", className)}
      style={{ opacity: 0.8 }}
    />
  );
}