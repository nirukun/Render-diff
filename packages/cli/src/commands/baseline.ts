/**
 * Baseline capture command
 */
import { Command } from "commander";
import { capture } from "../capture/index.js";
import { createBaselineReport, createErrorReport, writeJSONReport } from "../report/json.js";
import { formatBaselineSuccess, formatMetrics, formatError } from "../report/terminal.js";
import { parseViewport, resolveOutputDir } from "../utils.js";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { parseDockerOptions, runDockerContainer, ensureDockerImage } from "../docker/image.js";
import type { DockerOptions } from "../types.js";

export interface BaselineOptions {
  selector: string;
  frames: string;
  waitFor: string;
  injectTimestamp: string;
  viewport: string;
  out: string;
  docker: boolean;
  headless: boolean;
  json: boolean;
}

export function createBaselineCommand(): Command {
  const cmd = new Command("baseline")
    .description("Capture baseline frames and metrics for a WebGL/Canvas page")
    .argument("<url>", "URL to capture")
    .option("-s, --selector <css>", "CSS selector for target canvas", "canvas")
    .option("-f, --frames <n>", "Number of frames to capture", "60")
    .option("-w, --wait-for <event>", 'Wait condition: "webgl-ready" | "load" | "idle" | JS expression', "webgl-ready")
    .option("-t, --inject-timestamp <ms>", "Fixed performance.now() value for determinism", "0")
    .option("-v, --viewport <W,H>", "Viewport size as WIDTH,HEIGHT", "1920,1080")
    .option("-o, --out <dir>", "Output directory for baseline", "./baselines")
    .option("--docker", "Run inside Docker container for parity")
    .option("--headless", "Run headless (default: true)", true)
    .option("--json", "Output JSON report to stdout")
    .action(async (url: string, options: BaselineOptions) => {
      await runBaseline(url, options);
    });

  return cmd;
}

async function runBaseline(url: string, options: BaselineOptions): Promise<void> {
  // Parse numeric options
  const frames = parseInt(options.frames, 10);
  const injectTimestamp = parseInt(options.injectTimestamp, 10);

  const viewport = parseViewport(options.viewport);
  const outputDir = resolveOutputDir(options.out);
  const dockerOptions = parseDockerOptions(options.docker);

  if (dockerOptions.enabled) {
    await runInDocker("baseline", url, {
      frames: frames.toString(),
      injectTimestamp: injectTimestamp.toString(),
      viewport: `${viewport.width},${viewport.height}`,
      selector: options.selector,
      waitFor: options.waitFor,
      headless: options.headless.toString(),
      json: options.json.toString(),
      out: outputDir,
    }, dockerOptions);
    return;
  }

  try {
    // Ensure output directory exists
    await mkdir(outputDir, { recursive: true });

    const captureOptions = {
      url,
      selector: options.selector,
      frames,
      waitFor: options.waitFor,
      injectTimestamp,
      viewport,
      headless: options.headless,
    };

    console.log(`Capturing baseline from ${url}...`);
    console.log(`Viewport: ${viewport.width}x${viewport.height}, Frames: ${frames}`);

    const result = await capture(captureOptions);

    // Save baseline image
    const baselinePath = join(outputDir, "baseline.png");
    await writeFile(baselinePath, result.medianFrame);

    // Save metrics
    const metricsPath = join(outputDir, "metrics.json");
    await writeFile(metricsPath, JSON.stringify(result.metrics, null, 2));

    // Save baseline data (image + metrics) as a single reference
    const baselineDataPath = join(outputDir, "baseline.json");
    await writeFile(baselineDataPath, JSON.stringify({
      metrics: result.metrics,
      imagePath: "baseline.png",
    }, null, 2));

    if (options.json) {
      const report = createBaselineReport(url, viewport, result.metrics, baselinePath);
      console.log(writeJSONReport(report));
    } else {
      console.log(formatBaselineSuccess({
        command: "baseline",
        url,
        timestamp: new Date().toISOString(),
        viewport,
        baselinePath,
        passed: true,
      }));
      console.log(formatMetrics(result.metrics));
    }

    console.log(`\nBaseline saved to ${outputDir}`);
    console.log(`  - baseline.png (median frame)`);
    console.log(`  - metrics.json (frame timing)`);
    console.log(`  - baseline.json (reference data)`);

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (options.json) {
      const report = createErrorReport("baseline", url, new Error(message));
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