/**
 * Frame timing metrics collection and analysis
 */
import type { FrameData, CaptureMetrics, Viewport } from "../types.js";

export function computeMetrics(frames: FrameData[], viewport: Viewport): CaptureMetrics {
  if (frames.length === 0) {
    throw new Error("No frames to compute metrics from");
  }

  const frameTimes = frames.map((f) => f.frameTime);
  const sortedTimes = [...frameTimes].sort((a, b) => a - b);

  const sum = frameTimes.reduce((a, b) => a + b, 0);
  const avg = sum / frameTimes.length;
  // frames.length > 0 guaranteed by check above, so sortedTimes has at least one element
  const min = sortedTimes[0]!;
  const max = sortedTimes[sortedTimes.length - 1]!;

  return {
    avgFrameMs: Number(avg.toFixed(2)),
    minFrameMs: Number(min.toFixed(2)),
    maxFrameMs: Number(max.toFixed(2)),
    frameTimes: frameTimes.map((t) => Number(t.toFixed(2))),
    viewport,
    timestamp: new Date().toISOString(),
  };
}

export function findMedianFrame(frames: FrameData[]): Buffer {
  if (frames.length === 0) {
    throw new Error("No frames to find median from");
  }

  // Sort by frame time and pick middle
  const sorted = [...frames].sort((a, b) => a.frameTime - b.frameTime);
  const medianIndex = Math.floor(sorted.length / 2);
  return sorted[medianIndex]!.imageBuffer;
}

export function compareFrameTimes(
  baseline: CaptureMetrics,
  current: CaptureMetrics,
  maxAllowedMs: number
): {
  baselineAvgMs: number;
  currentAvgMs: number;
  deltaMs: number;
  deltaPercent: number;
  passed: boolean;
  maxAllowedMs: number;
} {
  const deltaMs = current.avgFrameMs - baseline.avgFrameMs;
  const deltaPercent = baseline.avgFrameMs > 0 ? (deltaMs / baseline.avgFrameMs) * 100 : 0;

  return {
    baselineAvgMs: baseline.avgFrameMs,
    currentAvgMs: current.avgFrameMs,
    deltaMs: Number(deltaMs.toFixed(2)),
    deltaPercent: Number(deltaPercent.toFixed(2)),
    passed: current.avgFrameMs <= maxAllowedMs,
    maxAllowedMs,
  };
}

export function formatMetrics(metrics: CaptureMetrics): string {
  return [
    `Average frame time: ${metrics.avgFrameMs}ms`,
    `Min frame time: ${metrics.minFrameMs}ms`,
    `Max frame time: ${metrics.maxFrameMs}ms`,
    `Frames captured: ${metrics.frameTimes.length}`,
    `Viewport: ${metrics.viewport.width}x${metrics.viewport.height}`,
  ].join("\n");
}