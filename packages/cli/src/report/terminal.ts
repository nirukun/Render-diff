/**
 * Human-readable terminal output formatting
 */
import type { CLIReport, CaptureMetrics } from "../types.js";

const COLORS = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
  gray: "\x1b[90m",
};

export function formatBaselineSuccess(report: CLIReport): string {
  const lines = [
    `${COLORS.green}✓${COLORS.reset} Baseline captured successfully`,
    "",
    `${COLORS.bold}URL:${COLORS.reset} ${report.url}`,
    `${COLORS.bold}Viewport:${COLORS.reset} ${report.viewport.width}x${report.viewport.height}`,
    `${COLORS.bold}Saved to:${COLORS.reset} ${report.baselinePath}`,
    "",
    `${COLORS.cyan}Metrics:${COLORS.reset}`,
    `  Average frame time: see metrics.json`,
  ];
  return lines.join("\n");
}

export function formatCheckResult(report: CLIReport): string {
  if (report.error) {
    return formatError(report.error);
  }

  if (!report.diff || !report.frameTime) {
    return `${COLORS.red}✗${COLORS.reset} Invalid report: missing diff or frame time data`;
  }

  const { diff, frameTime } = report;
  const passed = report.passed;

  const lines = [
    passed ? `${COLORS.green}✓${COLORS.reset} No regression detected` : `${COLORS.red}✗${COLORS.reset} Regression detected`,
    "",
    `${COLORS.bold}URL:${COLORS.reset} ${report.url}`,
    `${COLORS.bold}Viewport:${COLORS.reset} ${report.viewport.width}x${report.viewport.height}`,
    "",
    `${COLORS.cyan}Pixel Diff:${COLORS.reset}`,
    `  Status: ${diff.passed ? `${COLORS.green}PASS${COLORS.reset}` : `${COLORS.red}FAIL${COLORS.reset}`}`,
    `  Mismatch: ${diff.mismatchPercent.toFixed(4)}%`,
    `  Diff image: ${report.diffPath}`,
    "",
    `${COLORS.cyan}Frame Time:${COLORS.reset}`,
    `  Status: ${frameTime.passed ? `${COLORS.green}PASS${COLORS.reset}` : `${COLORS.red}FAIL${COLORS.reset}`}`,
    `  Current avg: ${frameTime.currentAvgMs.toFixed(2)}ms`,
    `  Baseline avg: ${frameTime.baselineAvgMs.toFixed(2)}ms`,
    `  Delta: ${frameTime.deltaMs >= 0 ? "+" : ""}${frameTime.deltaMs.toFixed(2)}ms (${frameTime.deltaPercent >= 0 ? "+" : ""}${frameTime.deltaPercent.toFixed(2)}%)`,
    `  Max allowed: ${frameTime.maxAllowedMs}ms`,
  ];

  if (report.baselinePath) {
    lines.push("", `${COLORS.dim}Baseline: ${report.baselinePath}${COLORS.reset}`);
    lines.push(`${COLORS.dim}Current: ${report.currentPath}${COLORS.reset}`);
  }

  return lines.join("\n");
}

export function formatError(message: string): string {
  return `${COLORS.red}✗ Error:${COLORS.reset} ${message}`;
}

export function formatMetrics(metrics: CaptureMetrics): string {
  const lines = [
    `${COLORS.cyan}Capture Metrics:${COLORS.reset}`,
    `  Frames: ${metrics.frameTimes.length}`,
    `  Average: ${metrics.avgFrameMs.toFixed(2)}ms`,
    `  Min: ${metrics.minFrameMs.toFixed(2)}ms`,
    `  Max: ${metrics.maxFrameMs.toFixed(2)}ms`,
    `  Viewport: ${metrics.viewport.width}x${metrics.viewport.height}`,
  ];
  return lines.join("\n");
}

export function formatHelp(): string {
  return `
${COLORS.bold}render-diff${COLORS.reset} - Visual regression & frame-timing for WebGL/Canvas

${COLORS.cyan}Usage:${COLORS.reset}
  render-diff <command> [options]

${COLORS.cyan}Commands:${COLORS.reset}
  baseline <url>    Capture baseline frames and metrics
  check <url>       Verify against baseline

${COLORS.cyan}Options (baseline):${COLORS.reset}
  --selector <css>      CSS selector for canvas (default: "canvas")
  --frames <n>          Number of frames to capture (default: 60)
  --wait-for <event>    Wait condition: webgl-ready|load|idle|<js> (default: "webgl-ready")
  --inject-timestamp <ms> Fixed performance.now() value (default: 0)
  --viewport <W,H>      Viewport size (default: "1920,1080")
  --out <dir>           Output directory (default: "./baselines")
  --docker              Run in Docker container
  --headless            Run headless (default: true)

${COLORS.cyan}Options (check):${COLORS.reset}
  --selector <css>      CSS selector for canvas (default: "canvas")
  --baseline <dir>      Baseline directory (required)
  --threshold <pct>     Pixel mismatch threshold 0-100 (default: 0.5)
  --max-frame-ms <ms>   Max average frame time (default: 20)
  --frames <n>          Frames to capture (default: 60)
  --wait-for <event>    Wait condition (default: "webgl-ready")
  --inject-timestamp <ms> Fixed timestamp (default: 0)
  --viewport <W,H>      Viewport size (default: "1920,1080")
  --json                Output JSON report to stdout
  --diff-out <dir>      Directory for diff images (default: "./diffs")
  --docker              Run in Docker container
  --headless            Run headless (default: true)

${COLORS.cyan}Examples:${COLORS.reset}
  # Capture baseline
  render-diff baseline https://app.com --selector "#webgl-canvas" --out ./baselines --docker

  # Check for regression (CI)
  render-diff check https://preview.com --baseline ./baselines --threshold 0.5 --max-frame-ms 20 --json --docker
`;
}