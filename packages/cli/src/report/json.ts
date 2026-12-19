/**
 * JSON report generation for machine-readable output
 */
import type { CLIReport, VerificationResult, CaptureMetrics, Viewport, BaselineData } from "../types.js";

export function createBaselineReport(
  url: string,
  viewport: Viewport,
  metrics: CaptureMetrics,
  baselinePath: string
): CLIReport {
  return {
    command: "baseline",
    url,
    timestamp: new Date().toISOString(),
    viewport,
    baselinePath,
    passed: true,
  };
}

export function createCheckReport(
  url: string,
  viewport: Viewport,
  result: VerificationResult,
  baselinePath: string,
  currentPath: string,
  diffPath: string
): CLIReport {
  return {
    command: "check",
    url,
    timestamp: new Date().toISOString(),
    viewport,
    diff: result.diff,
    frameTime: result.frameTime,
    baselinePath,
    currentPath,
    diffPath,
    passed: result.passed,
  };
}

export function createErrorReport(command: "baseline" | "check", url: string, error: Error): CLIReport {
  return {
    command,
    url,
    timestamp: new Date().toISOString(),
    viewport: { width: 1920, height: 1080 },
    passed: false,
    error: error.message,
  };
}

export function writeJSONReport(report: CLIReport, _outputPath?: string): string {
  const json = JSON.stringify(report, null, 2);

  return json;
}

export function serializeMetrics(metrics: CaptureMetrics): object {
  return {
    avgFrameMs: metrics.avgFrameMs,
    minFrameMs: metrics.minFrameMs,
    maxFrameMs: metrics.maxFrameMs,
    frameTimes: metrics.frameTimes,
    viewport: metrics.viewport,
    timestamp: metrics.timestamp,
  };
}

export function serializeBaseline(baseline: BaselineData): object {
  return {
    metrics: serializeMetrics(baseline.metrics),
    // Image is saved separately as PNG
  };
}