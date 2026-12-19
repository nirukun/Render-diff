/**
 * Pixelmatch wrapper for image diffing with diff.png generation
 */
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import type { DiffOptions, DiffResult } from "../types.js";

export interface PixelmatchResult {
  mismatchCount: number;
  totalPixels: number;
  mismatchPercent: number;
  diffBuffer: Buffer;
}

export function diffImages(
  baseline: Buffer,
  current: Buffer,
  options: DiffOptions = { threshold: 0.1, includeAA: true, alpha: 0.5 }
): PixelmatchResult {
  // Parse PNGs
  const baselinePNG = PNG.sync.read(baseline);
  const currentPNG = PNG.sync.read(current);

  // Validate dimensions match
  if (baselinePNG.width !== currentPNG.width || baselinePNG.height !== currentPNG.height) {
    throw new Error(
      `Image dimensions mismatch: baseline ${baselinePNG.width}x${baselinePNG.height} vs current ${currentPNG.width}x${currentPNG.height}`
    );
  }

  // Create diff output PNG
  const diffPNG = new PNG({ width: baselinePNG.width, height: baselinePNG.height });

  // Run pixelmatch
  const mismatchCount = pixelmatch(
    baselinePNG.data,
    currentPNG.data,
    diffPNG.data,
    baselinePNG.width,
    baselinePNG.height,
    {
      threshold: options.threshold / 100, // pixelmatch expects 0-1
      includeAA: options.includeAA,
      alpha: options.alpha,
      diffColor: [255, 0, 0], // Red for differences
      diffColorAlt: [255, 0, 0],
    }
  );

  const totalPixels = baselinePNG.width * baselinePNG.height;
  const mismatchPercent = (mismatchCount / totalPixels) * 100;

  // Generate diff buffer
  const diffBuffer = PNG.sync.write(diffPNG, { colorType: 6 }); // RGBA

  return {
    mismatchCount,
    totalPixels,
    mismatchPercent: Number(mismatchPercent.toFixed(4)),
    diffBuffer,
  };
}

export function createDiffResult(
  baseline: Buffer,
  current: Buffer,
  options: DiffOptions,
  passed: boolean
): DiffResult {
  const { mismatchPercent, diffBuffer } = diffImages(baseline, current, options);

  return {
    mismatchPercent,
    diffImage: diffBuffer,
    currentImage: current,
    baselineImage: baseline,
    passed,
  };
}

export async function saveImages(
  outputDir: string,
  baseline: Buffer,
  current: Buffer,
  diff: Buffer,
  prefix: string = ""
): Promise<{ baselinePath: string; currentPath: string; diffPath: string }> {
  const fs = await import("fs/promises");
  const path = await import("path");

  await fs.mkdir(outputDir, { recursive: true });

  const baselinePath = path.join(outputDir, `${prefix}baseline.png`);
  const currentPath = path.join(outputDir, `${prefix}current.png`);
  const diffPath = path.join(outputDir, `${prefix}diff.png`);

  await Promise.all([
    fs.writeFile(baselinePath, baseline),
    fs.writeFile(currentPath, current),
    fs.writeFile(diffPath, diff),
  ]);

  return { baselinePath, currentPath, diffPath };
}