/**
 * Check/verification command
 */
import { Command } from "commander";
import { capture } from "../capture/index.js";
import { diffImages, createDiffResult, saveImages } from "../diff/pixelmatch.js";
import { compareFrameTimes } from "../capture/metrics.js";
import { evaluateVerification, type ThresholdConfig } from "../diff/threshold.js";
import { createCheckReport, createErrorReport, writeJSONReport } from "../report/json.js";
import { formatCheckResult, formatError } from "../report/terminal.js";
import { parseViewport, resolveOutputDir, loadBaseline } from "../utils.js";
import type { CaptureMetrics, DiffOptions } from "../types.js";
import { mkdir } from "fs/promises";
import { parseDockerOptions, runDockerContainer, ensureDockerImage } from "../docker/image.js";
import type { DockerOptions } from "../types.js";

export interface CheckOptions {
  selector: string;
  baseline: string;
  threshold: string;
  maxFrameMs: string;
  frames: string;
  waitFor: string;
  injectTimestamp: string;
  viewport: string;
  json: boolean;
  diffOut: string;
  docker: boolean;
  headless: boolean;
}

export function createCheckCommand(): Command {
  const cmd = new Command("check")
    .description("Verify current render against baseline")
    .argument("<url>", "URL to verify")
    .option("-s, --selector <css>", "CSS selector for target canvas", "canvas")
    .option("-b, --baseline <dir>", "Baseline directory (required)")
    .option("-t, --threshold <pct>", "Pixel mismatch threshold (0-100)", "0.5")
    .option("-m, --max-frame-ms <ms>", "Maximum average frame time (ms)", "20")
    .option("-f, --frames <n>", "Number of frames to capture", "60")
    .option("-w, --wait-for <event>", 'Wait condition: "webgl-ready" | "load" | "idle" | JS expression', "webgl-ready")
    .option("--inject-timestamp <ms>", "Fixed performance.now() value", "0")
    .option("-v, --viewport <W,H>", "Viewport size as WIDTH,HEIGHT", "1920,1080")
    .option("--json", "Output JSON report to stdout")
    .option("-d, --diff-out <dir>", "Output directory for diff images", "./diffs")
    .option("--docker", "Run inside Docker container for parity")
    .option("--headless", "Run headless (default: true)", true)
    .action(async (url: string, options: CheckOptions) => {
      await runCheck(url, options);
    });

  return cmd;
}

async function runCheck(url: string, options: CheckOptions): Promise<void> {
  // Parse numeric options
  const threshold = parseFloat(options.threshold);
  const maxFrameMs = parseInt(options.maxFrameMs, 10);
  const frames = parseInt(options.frames, 10);
  const injectTimestamp = parseInt(options.injectTimestamp, 10);

  const viewport = parseViewport(options.viewport);
  const diffOutDir = resolveOutputDir(options.diffOut);
  const dockerOptions = parseDockerOptions(options.docker);

  if (dockerOptions.enabled) {
    await runInDocker("check", url, {
      threshold: threshold.toString(),
      maxFrameMs: maxFrameMs.toString(),
      frames: frames.toString(),
      injectTimestamp: injectTimestamp.toString(),
      viewport: `${viewport.width},${viewport.height}`,
      selector: options.selector,
      waitFor: options.waitFor,
      headless: options.headless.toString(),
      json: options.json.toString(),
      baseline: options.baseline,
      diffOut: diffOutDir,
    }, dockerOptions);
    return;
  }

  try {
    // Load baseline
    const baselineData = await loadBaseline(options.baseline);
    const baselineMetrics: CaptureMetrics = baselineData.metrics;

    await mkdir(diffOutDir, { recursive: true });

    const captureOptions = {
      url,
      selector: options.selector,
      frames,
      waitFor: options.waitFor,
      injectTimestamp,
      viewport,
      headless: options.headless,
    };

    console.log(`Verifying ${url} against baseline...`);
    console.log(`Threshold: ${threshold}%, Max frame time: ${maxFrameMs}ms`);

    const result = await capture(captureOptions);

    // Diff images
    const diffOptions: DiffOptions = {
      threshold,
      includeAA: true,
      alpha: 0.5,
    };

    const pixelmatchResult = diffImages(baselineData.image, result.medianFrame, diffOptions);
    const diffResult = createDiffResult(baselineData.image, result.medianFrame, diffOptions,
      pixelmatchResult.mismatchPercent <= threshold);

    // Compare frame times
    const frameTimeComparison = compareFrameTimes(baselineMetrics, result.metrics, maxFrameMs);

    // Evaluate overall
    const config: ThresholdConfig = {
      pixelThreshold: threshold,
      maxFrameMs,
    };
    const verification = evaluateVerification(diffResult, frameTimeComparison, config);

    // Save diff images
    const savedPaths = await saveImages(diffOutDir, baselineData.image, result.medianFrame, diffResult.diffImage, "");

    if (options.json) {
      const report = createCheckReport(
        url,
        viewport,
        verification,
        options.baseline,
        savedPaths.currentPath,
        savedPaths.diffPath
      );
      console.log(writeJSONReport(report));
    } else {
      console.log(formatCheckResult({
        command: "check",
        url,
        timestamp: new Date().toISOString(),
        viewport,
        diff: diffResult,
        frameTime: frameTimeComparison,
        baselinePath: options.baseline,
        currentPath: savedPaths.currentPath,
        diffPath: savedPaths.diffPath,
        passed: verification.passed,
      }));
    }

    // Exit with appropriate code
    process.exit(verification.passed ? 0 : 1);

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    if (options.json) {
      const report = createErrorReport("check", url, new Error(message));
      console.log(writeJSONReport(report));
    } else {
      console.error(formatError(message));
    }
    process.exit(1);
  }
}

async function runInDocker(
  command: "baseline" | "check",
  url: string,
  options: Record<string, string | number | boolean | undefined>,
  dockerOptions: DockerOptions
): Promise<void> {
  const args = [command, url];

  // Add options as CLI arguments
  for (const [key, value] of Object.entries(options)) {
    if (value === true) {
      args.push(`--${key}`);
    } else if (value !== false && value !== undefined && value !== null) {
      args.push(`--${key}`, String(value));
    }
  }

  await ensureDockerImage(dockerOptions.image || "ghcr.io/render-diff/cli:latest");

  const result = await runDockerContainer({
    image: dockerOptions.image || "ghcr.io/render-diff/cli:latest",
    args,
    workDir: dockerOptions.workDir || process.cwd(),
  });

  // Output container stdout/stderr
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);

  process.exit(result.exitCode);
}