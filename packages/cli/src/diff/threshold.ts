/**
 * Threshold evaluation logic for pass/fail decisions
 */
import type { DiffResult, FrameTimeComparison, VerificationResult } from "../types.js";

export interface ThresholdConfig {
  pixelThreshold: number; // 0-100 percentage
  maxFrameMs: number;
}

export function evaluateDiff(diff: DiffResult, threshold: number): boolean {
  return diff.mismatchPercent <= threshold;
}

export function evaluateFrameTime(comparison: FrameTimeComparison, maxFrameMs: number): boolean {
  return comparison.currentAvgMs <= maxFrameMs;
}

export function evaluateVerification(
  diff: DiffResult,
  frameTime: FrameTimeComparison,
  config: ThresholdConfig
): VerificationResult {
  const diffPassed = evaluateDiff(diff, config.pixelThreshold);
  const frameTimePassed = evaluateFrameTime(frameTime, config.maxFrameMs);

  return {
    diff,
    frameTime,
    passed: diffPassed && frameTimePassed,
  };
}

export function formatThresholdResult(
  diff: DiffResult,
  frameTime: FrameTimeComparison,
  config: ThresholdConfig
): string {
  const diffStatus = diff.passed ? "✅ PASS" : "❌ FAIL";
  const frameStatus = frameTime.passed ? "✅ PASS" : "❌ FAIL";

  return [
    `Pixel Diff: ${diffStatus}`,
    `  Mismatch: ${diff.mismatchPercent.toFixed(4)}% (threshold: ${config.pixelThreshold}%)`,
    ``,
    `Frame Time: ${frameStatus}`,
    `  Current: ${frameTime.currentAvgMs.toFixed(2)}ms`,
    `  Baseline: ${frameTime.baselineAvgMs.toFixed(2)}ms`,
    `  Delta: ${frameTime.deltaMs >= 0 ? "+" : ""}${frameTime.deltaMs.toFixed(2)}ms (${frameTime.deltaPercent >= 0 ? "+" : ""}${frameTime.deltaPercent.toFixed(2)}%)`,
    `  Max Allowed: ${config.maxFrameMs}ms`,
  ].join("\n");
}