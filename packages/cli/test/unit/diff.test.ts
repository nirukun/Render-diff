/**
 * Unit tests for diff functionality
 */
import { describe, it, expect, beforeAll } from "vitest";
import { diffImages, createDiffResult } from "../../src/diff/pixelmatch.js";
import { PNG } from "pngjs";

// Create test PNG buffers
function createTestPNG(width: number, height: number, color: [number, number, number, number]): Buffer {
  const png = new PNG({ width, height });
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      png.data[idx] = color[0];
      png.data[idx + 1] = color[1];
      png.data[idx + 2] = color[2];
      png.data[idx + 3] = color[3];
    }
  }
  return PNG.sync.write(png);
}

describe("diff/pixelmatch", () => {
  let baseline: Buffer;
  let current: Buffer;
  let different: Buffer;

  beforeAll(() => {
    baseline = createTestPNG(100, 100, [255, 0, 0, 255]); // Red
    current = createTestPNG(100, 100, [255, 0, 0, 255]);   // Same red
    different = createTestPNG(100, 100, [0, 255, 0, 255]);  // Green
  });

  it("should return 0% mismatch for identical images", () => {
    const result = diffImages(baseline, current, { threshold: 0.1, includeAA: true, alpha: 0.5 });
    expect(result.mismatchPercent).toBe(0);
    expect(result.mismatchCount).toBe(0);
    expect(result.totalPixels).toBe(10000);
  });

  it("should detect 100% mismatch for completely different images", () => {
    const result = diffImages(baseline, different, { threshold: 0.1, includeAA: true, alpha: 0.5 });
    expect(result.mismatchPercent).toBe(100);
    expect(result.mismatchCount).toBe(10000);
  });

  it("should generate valid diff buffer", () => {
    const result = diffImages(baseline, different, { threshold: 0.1, includeAA: true, alpha: 0.5 });
    expect(result.diffBuffer).toBeInstanceOf(Buffer);
    expect(result.diffBuffer.length).toBeGreaterThan(0);
  });

  it("should create DiffResult with passed=true for matching images", () => {
    const result = createDiffResult(baseline, current, { threshold: 0.5, includeAA: true, alpha: 0.5 }, true);
    expect(result.passed).toBe(true);
    expect(result.mismatchPercent).toBe(0);
  });

  it("should create DiffResult with passed=false for different images", () => {
    const result = createDiffResult(baseline, different, { threshold: 0.5, includeAA: true, alpha: 0.5 }, false);
    expect(result.passed).toBe(false);
    expect(result.mismatchPercent).toBe(100);
  });

  it("should throw on dimension mismatch", () => {
    const small = createTestPNG(50, 50, [255, 0, 0, 255]);
    expect(() => diffImages(baseline, small, { threshold: 0.1, includeAA: true, alpha: 0.5 }))
      .toThrow("Image dimensions mismatch");
  });
});