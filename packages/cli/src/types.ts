/**
 * Core type definitions for render-diff CLI
 */

export interface Viewport {
  width: number;
  height: number;
}

export interface CaptureOptions {
  url: string;
  selector: string;
  frames: number;
  waitFor: WaitCondition;
  injectTimestamp: number;
  viewport: Viewport;
  headless: boolean;
}

export type WaitCondition = string; // "webgl-ready" | "load" | "idle" | custom JS expression

export interface FrameData {
  imageBuffer: Buffer;
  timestamp: number;
  frameTime: number;
}

export interface CaptureResult {
  frames: FrameData[];
  medianFrame: Buffer;
  metrics: CaptureMetrics;
}

export interface CaptureMetrics {
  avgFrameMs: number;
  minFrameMs: number;
  maxFrameMs: number;
  frameTimes: number[];
  viewport: Viewport;
  timestamp: string;
}

export interface BaselineData {
  image: Buffer;
  metrics: CaptureMetrics;
}

export interface DiffOptions {
  threshold: number; // 0-100 percentage
  includeAA: boolean;
  alpha: number;
}

export interface DiffResult {
  mismatchPercent: number;
  diffImage: Buffer;
  currentImage: Buffer;
  baselineImage: Buffer;
  passed: boolean;
}

export interface FrameTimeComparison {
  baselineAvgMs: number;
  currentAvgMs: number;
  deltaMs: number;
  deltaPercent: number;
  passed: boolean;
  maxAllowedMs: number;
}

export interface VerificationResult {
  diff: DiffResult;
  frameTime: FrameTimeComparison;
  passed: boolean;
}

export interface CLIReport {
  command: "baseline" | "check";
  url: string;
  timestamp: string;
  viewport: Viewport;
  diff?: DiffResult;
  frameTime?: FrameTimeComparison;
  baselinePath?: string;
  currentPath?: string;
  diffPath?: string;
  passed: boolean;
  error?: string;
}

export interface DockerOptions {
  enabled: boolean;
  image?: string;
  workDir?: string;
}