/**
 * Canvas targeting and cropping utilities
 */
import type { Page, ElementHandle } from "playwright";
import type { FrameData } from "../types.js";

export interface CanvasBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export async function findCanvas(page: Page, selector: string): Promise<ElementHandle<HTMLCanvasElement> | null> {
  const element = await page.$(selector);
  if (!element) return null;

  const tagName = await element.evaluate((el) => el.tagName.toLowerCase());
  if (tagName !== "canvas") {
    // Try to find canvas within the element
    const canvas = await element.$("canvas");
    return canvas as ElementHandle<HTMLCanvasElement> | null;
  }

  return element as ElementHandle<HTMLCanvasElement>;
}

export async function getCanvasBounds(page: Page, canvas: ElementHandle<HTMLCanvasElement>): Promise<CanvasBounds> {
  const bounds = await canvas.boundingBox();
  if (!bounds) {
    throw new Error("Canvas has no bounding box (possibly hidden or zero size)");
  }
  return {
    x: Math.round(bounds.x),
    y: Math.round(bounds.y),
    width: Math.round(bounds.width),
    height: Math.round(bounds.height),
  };
}

export async function captureCanvasFrame(
  page: Page,
  canvas: ElementHandle<HTMLCanvasElement>,
  _bounds: CanvasBounds
): Promise<Buffer> {
  // Capture via canvas.toDataURL for pixel-perfect capture
  const dataUrl = await canvas.evaluate((el: HTMLCanvasElement) => {
    return el.toDataURL("image/png");
  });

  // Convert base64 to buffer
  const parts = dataUrl.split(",");
  const base64 = (parts.length > 1 ? parts[1] : dataUrl) as string;
  return Buffer.from(base64, "base64");
}

export async function captureFullPage(page: Page): Promise<Buffer> {
  return page.screenshot({
    type: "png",
    fullPage: false,
    animations: "disabled",
  });
}

export function cropToCanvas(imageBuffer: Buffer, _bounds: CanvasBounds): Buffer {
  // For now, we rely on canvas.toDataURL which captures only the canvas
  // This function would be used if we did full-page screenshots
  // Implementation would use sharp or similar for cropping
  return imageBuffer;
}

export async function captureFrames(
  page: Page,
  selector: string,
  frameCount: number
): Promise<FrameData[]> {
  const canvas = await findCanvas(page, selector);
  if (!canvas) {
    throw new Error(`Canvas not found with selector: ${selector}`);
  }

  const bounds = await getCanvasBounds(page, canvas);
  const frames: FrameData[] = [];

  for (let i = 0; i < frameCount; i++) {
    // Step the deterministic RAF
    await page.evaluate(() => {
      (window as unknown as { __RENDER_DIFF_RAF__?: { step: () => void } }).__RENDER_DIFF_RAF__?.step();
    });

    // Small delay to allow frame to render
    await page.waitForTimeout(16);

    const frameStart = performance.now();
    const imageBuffer = await captureCanvasFrame(page, canvas, bounds);
    const frameEnd = performance.now();

    frames.push({
      imageBuffer,
      timestamp: frameStart,
      frameTime: frameEnd - frameStart,
    });
  }

  return frames;
}