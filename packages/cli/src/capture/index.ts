/**
 * Main capture orchestration
 */
import type { CaptureOptions, CaptureResult, CaptureMetrics, Viewport } from "../types.js";
import { launchBrowser, createContext, waitForCondition, createChromiumConfig } from "./chromium.js";
import { captureFrames } from "./canvas.js";
import { injectDeterministicRAF, waitForWebGLReady } from "./raf.js";
import { computeMetrics, findMedianFrame } from "./metrics.js";

export async function capture(options: CaptureOptions): Promise<CaptureResult> {
  const config = createChromiumConfig(options);
  const browser = await launchBrowser(config);

  try {
    const context = await createContext(browser, options.viewport);
    const page = await context.newPage();

    // Inject deterministic RAF before navigation
    await injectDeterministicRAF(page, {
      fixedTimestamp: options.injectTimestamp,
      frameStep: 1000 / 60,
      totalFrames: options.frames,
    });

    // Navigate to URL
    await page.goto(options.url, { waitUntil: "domcontentloaded", timeout: 60000 });

    // Wait for the specified condition
    await waitForCondition(page, options.waitFor);

    // Additional WebGL ready check
    await waitForWebGLReady(page, options.selector);

    // Capture frames
    const frames = await captureFrames(page, options.selector, options.frames);

    // Compute metrics and median frame
    const metrics = computeMetrics(frames, options.viewport);
    const medianFrame = findMedianFrame(frames);

    return {
      frames,
      medianFrame,
      metrics,
    };
  } finally {
    await browser.close();
  }
}

export async function captureSingleFrame(
  url: string,
  selector: string,
  viewport: Viewport,
  headless: boolean = true,
  waitFor: string = "webgl-ready"
): Promise<{ image: Buffer; metrics: CaptureMetrics }> {
  const result = await capture({
    url,
    selector,
    frames: 1,
    waitFor,
    injectTimestamp: 0,
    viewport,
    headless,
  });

  return {
    image: result.medianFrame,
    metrics: result.metrics,
  };
}