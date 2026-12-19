/**
 * Unit tests for threshold evaluation
 */
import { describe, it, expect } from "vitest";
import { evaluateDiff, evaluateFrameTime, evaluateVerification, formatThresholdResult } from "../../src/diff/threshold.js";
import { DiffResult, FrameTimeComparison } from "../../src/types.js";

describe("diff/threshold", () => {
  const createDiffResult = (mismatchPercent: number, passed: boolean): DiffResult => ({
    mismatchPercent,
    diffImage: Buffer.from([]),
    currentImage: Buffer.from([]),
    baselineImage: Buffer.from([]),
    passed,
  });

  const createFrameTimeComparison = (currentAvgMs: number, baselineAvgMs: number, maxAllowedMs: number): FrameTimeComparison => ({
    baselineAvgMs,
    currentAvgMs,
    deltaMs: currentAvgMs - baselineAvgMs,
    deltaPercent: ((currentAvgMs - baselineAvgMs) / baselineAvgMs) * 100,
    passed: currentAvgMs <= maxAllowedMs,
    maxAllowedMs,
  });

  describe("evaluateDiff", () => {
    it("should pass when mismatch is below threshold", () => {
      const diff = createDiffResult(0.3, true);
      expect(evaluateDiff(diff, 0.5)).toBe(true);
    });

    it("should fail when mismatch exceeds threshold", () => {
      const diff = createDiffResult(1.0, false);
      expect(evaluateDiff(diff, 0.5)).toBe(false);
    });

    it("should pass at exact threshold", () => {
      const diff = createDiffResult(0.5, true);
      expect(evaluateDiff(diff, 0.5)).toBe(true);
    });
  });

  describe("evaluateFrameTime", () => {
    it("should pass when current frame time is below max", () => {
      const ft = createFrameTimeComparison(15, 16, 20);
      expect(evaluateFrameTime(ft, 20)).toBe(true);
    });

    it("should fail when current frame time exceeds max", () => {
      const ft = createFrameTimeComparison(25, 16, 20);
      expect(evaluateFrameTime(ft, 20)).toBe(false);
    });

    it("should pass at exact max", () => {
      const ft = createFrameTimeComparison(20, 16, 20);
      expect(evaluateFrameTime(ft, 20)).toBe(true);
    });
  });

  describe("evaluateVerification", () => {
    it("should pass when both diff and frame time pass", () => {
      const diff = createDiffResult(0.3, true);
      const ft = createFrameTimeComparison(15, 16, 20);
      const result = evaluateVerification(diff, ft, { pixelThreshold: 0.5, maxFrameMs: 20 });
      expect(result.passed).toBe(true);
    });

    it("should fail when diff fails but frame time passes", () => {
      const diff = createDiffResult(1.0, false);
      const ft = createFrameTimeComparison(15, 16, 20);
      const result = evaluateVerification(diff, ft, { pixelThreshold: 0.5, maxFrameMs: 20 });
      expect(result.passed).toBe(false);
    });

    it("should fail when frame time fails but diff passes", () => {
      const diff = createDiffResult(0.3, true);
      const ft = createFrameTimeComparison(25, 16, 20);
      const result = evaluateVerification(diff, ft, { pixelThreshold: 0.5, maxFrameMs: 20 });
      expect(result.passed).toBe(false);
    });

    it("should fail when both fail", () => {
      const diff = createDiffResult(1.0, false);
      const ft = createFrameTimeComparison(25, 16, 20);
      const result = evaluateVerification(diff, ft, { pixelThreshold: 0.5, maxFrameMs: 20 });
      expect(result.passed).toBe(false);
    });
  });

  describe("formatThresholdResult", () => {
    it("should format output with PASS/FAIL indicators", () => {
      const diff = createDiffResult(0.3, true);
      const ft = createFrameTimeComparison(15, 16, 20);
      const output = formatThresholdResult(diff, ft, { pixelThreshold: 0.5, maxFrameMs: 20 });

      expect(output).toContain("PASS");
      expect(output).toContain("0.3000%");
      expect(output).toContain("15.00ms");
      expect(output).toContain("16.00ms");
    });
  });
});