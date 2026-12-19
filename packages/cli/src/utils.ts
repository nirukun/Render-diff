/**
 * Utility functions for CLI
 */
import type { Viewport, CaptureMetrics } from "./types.js";
import { readFile } from "fs/promises";
import { join } from "path";

export function parseViewport(viewport: string): Viewport {
  if (viewport === "device") {
    return { width: 1920, height: 1080 };
  }

  const parts = viewport.split(",").map((p) => parseInt(p.trim(), 10));
  if (parts.length !== 2 || parts.some(isNaN)) {
    throw new Error(`Invalid viewport format: ${viewport}. Use "WIDTH,HEIGHT" or "device"`);
  }
  // parts.length === 2 guaranteed by check above
  return { width: parts[0]!, height: parts[1]! };
}

export function resolveOutputDir(dir: string): string {
  // Resolve relative to cwd
  return dir.startsWith("/") ? dir : join(process.cwd(), dir);
}

export interface BaselineData {
  image: Buffer;
  metrics: CaptureMetrics;
}

export async function loadBaseline(baselineDir: string): Promise<BaselineData> {
  const baselinePath = join(baselineDir, "baseline.png");
  const metricsPath = join(baselineDir, "metrics.json");

  const [imageBuffer, metricsJson] = await Promise.all([
    readFile(baselinePath),
    readFile(metricsPath, "utf-8"),
  ]);

  const metrics = JSON.parse(metricsJson) as CaptureMetrics;

  return { image: imageBuffer, metrics };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms.toFixed(0)}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${(ms / 60000).toFixed(1)}m`;
}