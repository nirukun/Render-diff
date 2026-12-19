/**
 * Integration test for WebGL canvas capture
 * Note: This test requires a running HTTP server serving the test fixture
 * Run with: pnpm test:integration
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer, Server } from "http";
import { readFile } from "fs/promises";
import { join } from "path";
import { fileURLToPath } from "url";
import { capture } from "../../src/capture/index.js";
import { diffImages } from "../../src/diff/pixelmatch.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const FIXTURE_DIR = join(__dirname, "..", "fixtures");
const TEST_PORT = 34567;
const TEST_URL = `http://localhost:${TEST_PORT}/test-canvas.html`;

let httpServer: Server;

async function startHttpServer(): Promise<void> {
  return new Promise((resolve, reject) => {
    httpServer = createServer(async (req, res) => {
      try {
        let filePath = join(FIXTURE_DIR, req.url === "/" ? "test-canvas.html" : req.url!.slice(1));
        const content = await readFile(filePath);
        const ext = filePath.split(".").pop()?.toLowerCase();
        const contentType = ext === "html" ? "text/html" : ext === "js" ? "application/javascript" : "text/plain";
        res.writeHead(200, { "Content-Type": contentType });
        res.end(content);
      } catch {
        res.writeHead(404);
        res.end("Not found");
      }
    });

    httpServer.listen(TEST_PORT, () => {
      // Give server time to start
      setTimeout(resolve, 500);
    });

    httpServer.on("error", reject);

    // Timeout after 10 seconds
    setTimeout(() => reject(new Error("HTTP server startup timeout")), 10000);
  });
}

async function stopHttpServer(): Promise<void> {
  if (httpServer) {
    await new Promise<void>((resolve) => {
      httpServer.close(() => resolve());
    });
  }
}

describe("integration/webgl-canvas", () => {
  beforeAll(async () => {
    await startHttpServer();
  }, 15000);

  afterAll(async () => {
    await stopHttpServer();
  });

  it("should capture frames from WebGL canvas", async () => {
    const result = await capture({
      url: TEST_URL,
      selector: "#webgl-canvas",
      frames: 10,
      waitFor: "webgl-ready",
      injectTimestamp: 0,
      viewport: { width: 800, height: 600 },
      headless: true,
    });

    expect(result.frames).toHaveLength(10);
    expect(result.medianFrame).toBeInstanceOf(Buffer);
    expect(result.metrics.avgFrameMs).toBeGreaterThan(0);
    expect(result.metrics.frameTimes).toHaveLength(10);
  }, 60000);

  it("should produce consistent baseline on repeated captures", async () => {
    const result1 = await capture({
      url: TEST_URL,
      selector: "#webgl-canvas",
      frames: 5,
      waitFor: "webgl-ready",
      injectTimestamp: 0,
      viewport: { width: 800, height: 600 },
      headless: true,
    });

    const result2 = await capture({
      url: TEST_URL,
      selector: "#webgl-canvas",
      frames: 5,
      waitFor: "webgl-ready",
      injectTimestamp: 0,
      viewport: { width: 800, height: 600 },
      headless: true,
    });

    // With deterministic RAF, frames should be very similar
    const diff = diffImages(result1.medianFrame, result2.medianFrame, {
      threshold: 0.1,
      includeAA: true,
      alpha: 0.5,
    });

    // Should have very low mismatch (deterministic rendering)
    expect(diff.mismatchPercent).toBeLessThan(1.0);
  }, 120000);
});