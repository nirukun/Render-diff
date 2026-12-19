/**
 * Chromium launch configuration for deterministic WebGL capture
 */
import { chromium, type Browser, type BrowserContext, type Page, type LaunchOptions } from "playwright";
import type { Viewport, CaptureOptions } from "../types.js";

export interface ChromiumConfig {
  headless: boolean;
  viewport: Viewport;
  args: string[];
  env: Record<string, string>;
}

export const DEFAULT_CHROMIUM_ARGS = [
  "--use-gl=angle",
  "--use-angle=swiftshader",
  "--enable-webgl",
  "--enable-webgl2",
  "--disable-gpu-vsync",
  "--disable-background-timer-throttling",
  "--disable-backgrounding-occluded-windows",
  "--disable-renderer-backgrounding",
  "--disable-features=VizDisplayCompositor",
  "--no-sandbox",
  "--disable-setuid-sandbox",
  "--disable-dev-shm-usage",
  "--disable-accelerated-2d-canvas",
  "--disable-gpu-compositing",
  "--force-color-profile=srgb",
  "--disable-color-correction",
];

export function createChromiumConfig(options: CaptureOptions): ChromiumConfig {
  return {
    headless: options.headless,
    viewport: options.viewport,
    args: [...DEFAULT_CHROMIUM_ARGS, `--window-size=${options.viewport.width},${options.viewport.height}`],
    env: {
      ...process.env,
      // Force deterministic rendering
      MESA_LOADER_DRIVER_OVERRIDE: "swrast",
      GALLIUM_DRIVER: "swrast",
      LIBGL_ALWAYS_SOFTWARE: "1",
    },
  };
}

export async function launchBrowser(config: ChromiumConfig): Promise<Browser> {
  const launchOptions: LaunchOptions = {
    headless: config.headless,
    args: config.args,
    env: config.env,
  };

  return chromium.launch(launchOptions);
}

export async function createContext(browser: Browser, viewport: Viewport): Promise<BrowserContext> {
  return browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    isMobile: false,
    hasTouch: false,
    colorScheme: "dark",
    reducedMotion: "reduce",
    forcedColors: "none",
    // Disable animations for determinism
    javaScriptEnabled: true,
    bypassCSP: true,
    ignoreHTTPSErrors: true,
  });
}

export async function setupPage(page: Page, options: CaptureOptions): Promise<void> {
  // Set fixed viewport
  await page.setViewportSize(options.viewport);

  // Inject deterministic timing before navigation
  await page.addInitScript((injectTimestamp) => {
    // Override performance.now for deterministic timestamps
    const fixedTime = injectTimestamp;
    let frameCounter = 0;
    const frameStep = 16.666666666666668; // ~60fps

    performance.now = () => fixedTime + frameCounter * frameStep;

    // Override requestAnimationFrame for controlled stepping
    const originalRAF = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback: FrameRequestCallback) => {
      return originalRAF(() => {
        frameCounter++;
        callback(fixedTime + frameCounter * frameStep);
      });
    };

    // Expose control functions
    (window as unknown as { __RENDER_DIFF__?: { stepFrame: () => void; getFrameCount: () => number; resetFrames: () => void } }).__RENDER_DIFF__ = {
      stepFrame: () => {
        frameCounter++;
      },
      getFrameCount: () => frameCounter,
      resetFrames: () => {
        frameCounter = 0;
      },
    };
  }, options.injectTimestamp);
}

export async function waitForCondition(page: Page, condition: string): Promise<void> {
  switch (condition) {
    case "webgl-ready":
      await page.waitForFunction(() => {
        const canvas = document.querySelector("canvas");
        if (!canvas) return false;
        const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
        return gl !== null;
      }, { timeout: 30000 });
      break;
    case "load":
      await page.waitForLoadState("networkidle");
      break;
    case "idle":
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(500);
      break;
    default:
      // Custom JS expression
      await page.waitForFunction(condition, { timeout: 30000 });
  }
}