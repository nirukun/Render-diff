/**
 * Deterministic RAF (requestAnimationFrame) injection for consistent frame capture
 */
import type { Page } from "playwright";

export interface RAFConfig {
  fixedTimestamp: number;
  frameStep: number; // ms per frame (default: 16.666... for 60fps)
  totalFrames: number;
}

export const DEFAULT_RAF_CONFIG: RAFConfig = {
  fixedTimestamp: 0,
  frameStep: 1000 / 60, // 16.666...
  totalFrames: 60,
};

export async function injectDeterministicRAF(page: Page, config: RAFConfig = DEFAULT_RAF_CONFIG): Promise<void> {
  await page.addInitScript((cfg) => {
    const { fixedTimestamp, frameStep } = cfg;

    let frameCounter = 0;
    let rafCallbacks: FrameRequestCallback[] = [];

    // Deterministic performance.now
    performance.now = () => fixedTimestamp + frameCounter * frameStep;

    // Controlled requestAnimationFrame
    window.requestAnimationFrame = (callback: FrameRequestCallback) => {
      const id = rafCallbacks.length;
      rafCallbacks.push(callback);
      return id;
    };

    window.cancelAnimationFrame = (id: number) => {
      if (id >= 0 && id < rafCallbacks.length) {
        rafCallbacks[id] = () => {}; // no-op
      }
    };

    // Expose control API
    (window as unknown as { __RENDER_DIFF_RAF__?: { step: () => void; stepFrames: (count: number) => void; getFrameCount: () => number; getTimestamp: () => number; reset: () => void; flush: () => void } }).__RENDER_DIFF_RAF__ = {
      step: () => {
        frameCounter++;
        const currentCallbacks = [...rafCallbacks];
        rafCallbacks = [];
        const timestamp = fixedTimestamp + frameCounter * frameStep;

        for (const cb of currentCallbacks) {
          try {
            cb(timestamp);
          } catch (e) {
            console.error("RAF callback error:", e);
          }
        }
      },
      stepFrames: (count: number) => {
        for (let i = 0; i < count; i++) {
          (window as unknown as { __RENDER_DIFF_RAF__?: { step: () => void } }).__RENDER_DIFF_RAF__?.step();
        }
      },
      getFrameCount: () => frameCounter,
      getTimestamp: () => fixedTimestamp + frameCounter * frameStep,
      reset: () => {
        frameCounter = 0;
        rafCallbacks = [];
      },
      flush: () => {
        // Process all pending callbacks without advancing time
        const currentCallbacks = [...rafCallbacks];
        rafCallbacks = [];
        const timestamp = fixedTimestamp + frameCounter * frameStep;
        for (const cb of currentCallbacks) {
          try {
            cb(timestamp);
          } catch (e) {
            console.error("RAF callback error:", e);
          }
        }
      },
    };

    // Also expose on __RENDER_DIFF__ for compatibility
    const existingRenderDiff = (window as unknown as { __RENDER_DIFF__?: { step: () => void; stepFrames: (count: number) => void; getFrameCount: () => number; getTimestamp: () => number; reset: () => void; flush: () => void } }).__RENDER_DIFF__;
    const rafApi = (window as unknown as { __RENDER_DIFF_RAF__?: { step: () => void; stepFrames: (count: number) => void; getFrameCount: () => number; getTimestamp: () => number; reset: () => void; flush: () => void } }).__RENDER_DIFF_RAF__;
    const merged: { step: () => void; stepFrames: (count: number) => void; getFrameCount: () => number; getTimestamp: () => number; reset: () => void; flush: () => void } = {
      ...(existingRenderDiff || {}),
      ...(rafApi || {}),
    } as { step: () => void; stepFrames: (count: number) => void; getFrameCount: () => number; getTimestamp: () => number; reset: () => void; flush: () => void };
    (window as unknown as { __RENDER_DIFF__?: typeof merged }).__RENDER_DIFF__ = merged;
  }, config);
}

export async function stepFrames(page: Page, count: number): Promise<void> {
  await page.evaluate((n) => {
    const api = (window as unknown as { __RENDER_DIFF_RAF__?: { stepFrames: (count: number) => void } }).__RENDER_DIFF_RAF__;
    if (api && api.stepFrames) {
      api.stepFrames(n);
    }
  }, count);
}

export async function getFrameCount(page: Page): Promise<number> {
  return page.evaluate(() => {
    return (window as unknown as { __RENDER_DIFF_RAF__?: { getFrameCount: () => number } }).__RENDER_DIFF_RAF__?.getFrameCount() ?? 0;
  });
}

export async function waitForWebGLReady(page: Page, selector: string = "canvas", timeout: number = 30000): Promise<void> {
  await page.waitForFunction(
    (sel) => {
      const canvas = document.querySelector(sel);
      if (!canvas) return false;
      const gl = (canvas as HTMLCanvasElement).getContext("webgl2") || (canvas as HTMLCanvasElement).getContext("webgl");
      return gl !== null && typeof gl.getParameter === "function";
    },
    selector,
    { timeout }
  );
}