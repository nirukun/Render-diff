/**
 * Unit tests for metrics computation
 */
import { describe, it, expect } from "vitest";
import { computeMetrics, findMedianFrame, compareFrameTimes } from "../../src/capture/metrics.js";
import { FrameData, Viewport } from "../../src/types.js";

describe("capture/metrics", () => {
  const viewport: Viewport = { width: 1920, height: 1080 };

  const createFrames = (times: number[]): FrameData[] =>
    times.map((t, i) => ({
      imageBuffer: Buffer.from([i]),
      timestamp: Date.now() + i * 16,
      frameTime: t,
    }));

  describe("computeMetrics", () => {
    it("should compute correct average", () => {
      const frames = createFrames([16, 16, 16, 16, 16]);
      const metrics = computeMetrics(frames, viewport);
      expect(metrics.avgFrameMs).toBe(16);
    });

    it("should compute min/max correctly", () => {
      const frames = createFrames([10, 15, 20, 25, 30]);
      const metrics = computeMetrics(frames, viewport);
      expect(metrics.minFrameMs).toBe(10);
      expect(metrics.maxFrameMs).toBe(30);
    });

    it("should preserve frame times array", () => {
      const frames = createFrames([16.5, 17.2, 15.8]);
      const metrics = computeMetrics(frames, viewport);
      expect(metrics.frameTimes).toEqual([16.5, 17.2, 15.8]);
    });

    it("should throw on empty frames", () => {
      expect(() => computeMetrics([], viewport)).toThrow("No frames to compute metrics from");
    });
  });

  describe("findMedianFrame", () => {
    it("should return middle frame by frameTime", () => {
      const frames = createFrames([30, 10, 20]); // Sorted: 10, 20, 30 -> median index 1 = 20
      const median = findMedianFrame(frames);
      expect(median).toBe(frames[2].imageBuffer); // Original index 2 has frameTime 20
    });

    it("should throw on empty frames", () => {
      expect(() => findMedianFrame([])).toThrow("No frames to find median from");
    });
  });

  describe("compareFrameTimes", () => {
    it("should calculate delta correctly", () => {
      const baseline = { avgFrameMs: 16, minFrameMs: 15, maxFrameMs: 17, frameTimes: [], viewport, timestamp: "" };
      const current = { avgFrameMs: 20, minFrameMs: 18, maxFrameMs: 22, frameTimes: [], viewport, timestamp: "" };

      const result = compareFrameTimes(baseline, current, 25);
      expect(result.baselineAvgMs).toBe(16);
      expect(result.currentAvgMs).toBe(20);
      expect(result.deltaMs).toBe(4);
      expect(result.deltaPercent).toBe(25); // 4/16 * 100
      expect(result.passed).toBe(true);
    });

    it("should fail when current exceeds max", () => {
      const baseline = { avgFrameMs: 16, minFrameMs: 15, maxFrameMs: 17, frameTimes: [], viewport, timestamp: "" };
      const current = { avgFrameMs: 30, minFrameMs: 28, maxFrameMs: 32, frameTimes: [], viewport, timestamp: "" };

      const result = compareFrameTimes(baseline, current, 25);
      expect(result.passed).toBe(false);
    });
  });
});