"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface BackgroundGridProps {
  className?: string;
  variant?: "lines" | "dots" | "cross";
  opacity?: number;
  color?: string;
  size?: number;
  animate?: boolean;
  speed?: number;
}

export function BackgroundGrid({
  className,
  variant = "lines",
  opacity = 0.03,
  color = "#ffffff",
  size = 48,
  animate = false,
  speed = 20,
}: BackgroundGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;
        setDimensions({ width: canvas.width, height: canvas.height });
      }
    };

    resize();
    window.addEventListener("resize", resize);

    let offsetX = 0;
    let offsetY = 0;

    const render = () => {
      if (!ctx || dimensions.width === 0 || dimensions.height === 0) return;

      ctx.clearRect(0, 0, dimensions.width, dimensions.height);
      ctx.globalAlpha = opacity;

      const pixelSize = size * window.devicePixelRatio;

      if (variant === "lines") {
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1, window.devicePixelRatio * 0.5);

        // Vertical lines
        for (let x = -pixelSize + (offsetX % pixelSize); x < dimensions.width + pixelSize; x += pixelSize) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, dimensions.height);
          ctx.stroke();
        }

        // Horizontal lines
        for (let y = -pixelSize + (offsetY % pixelSize); y < dimensions.height + pixelSize; y += pixelSize) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(dimensions.width, y);
          ctx.stroke();
        }
      } else if (variant === "dots") {
        ctx.fillStyle = color;
        const radius = Math.max(1, window.devicePixelRatio * 0.75);

        for (let x = -pixelSize + (offsetX % pixelSize); x < dimensions.width + pixelSize; x += pixelSize) {
          for (let y = -pixelSize + (offsetY % pixelSize); y < dimensions.height + pixelSize; y += pixelSize) {
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (variant === "cross") {
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1, window.devicePixelRatio * 0.5);

        for (let x = -pixelSize + (offsetX % pixelSize); x < dimensions.width + pixelSize; x += pixelSize) {
          for (let y = -pixelSize + (offsetY % pixelSize); y < dimensions.height + pixelSize; y += pixelSize) {
            const crossSize = pixelSize * 0.3;
            ctx.beginPath();
            ctx.moveTo(x - crossSize, y);
            ctx.lineTo(x + crossSize, y);
            ctx.moveTo(x, y - crossSize);
            ctx.lineTo(x, y + crossSize);
            ctx.stroke();
          }
        }
      }

      if (animate) {
        offsetX += speed * 0.01;
        offsetY += speed * 0.005;
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", resize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [variant, opacity, color, size, animate, speed, dimensions.width, dimensions.height]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("absolute inset-0 pointer-events-none", className)}
      aria-hidden="true"
    />
  );
}

interface AuroraProps {
  className?: string;
  intensity?: number;
}

export function Aurora({ className, intensity = 1 }: AuroraProps) {
  return (
    <div
      className={cn(
        "absolute inset-0 pointer-events-none -z-10",
        "bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(0,229,255,0.12),transparent),radial-gradient(ellipse_60%_40%_at_100%_50%,rgba(184,155,255,0.08),transparent),radial-gradient(ellipse_50%_60%_at_0%_100%,rgba(0,255,136,0.06),transparent)]",
        className
      )}
      style={{ opacity: intensity }}
      aria-hidden="true"
    />
  );
}

interface NoiseOverlayProps {
  className?: string;
  opacity?: number;
}

export function NoiseOverlay({ className, opacity = 0.015 }: NoiseOverlayProps) {
  return (
    <div
      className={cn(
        "absolute inset-0 pointer-events-none",
        "bg-[url('data:image/svg+xml,%3Csvg%20viewBox=%270%200%20256%20256%27%20xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter%20id=%27noise%27%3E%3CfeTurbulence%20type=%27fractalNoise%27%20baseFrequency=%270.9%27%20numOctaves=%274%27%20stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect%20width=%27100%25%27%20height=%27100%25%27%20filter=%27url(%23noise)%27/%3E%3C/svg%3E')]",
        className
      )}
      style={{ opacity }}
      aria-hidden="true"
    />
  );
}