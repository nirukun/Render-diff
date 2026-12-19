/**
 * Unit tests for argument parsing utilities
 */
import { describe, it, expect } from "vitest";
import { parseViewport, resolveOutputDir, formatBytes, formatDuration } from "../../src/utils.js";

describe("utils", () => {
  describe("parseViewport", () => {
    it("should parse WIDTH,HEIGHT format", () => {
      expect(parseViewport("1920,1080")).toEqual({ width: 1920, height: 1080 });
      expect(parseViewport(" 800 , 600 ")).toEqual({ width: 800, height: 600 });
    });

    it("should handle device keyword", () => {
      expect(parseViewport("device")).toEqual({ width: 1920, height: 1080 });
    });

    it("should throw on invalid format", () => {
      expect(() => parseViewport("1920")).toThrow("Invalid viewport format");
      expect(() => parseViewport("abc,def")).toThrow("Invalid viewport format");
      expect(() => parseViewport("1920,1080,720")).toThrow("Invalid viewport format");
    });
  });

  describe("resolveOutputDir", () => {
    it("should return absolute paths as-is", () => {
      expect(resolveOutputDir("/absolute/path")).toBe("/absolute/path");
    });

    it("should resolve relative paths to cwd", () => {
      const result = resolveOutputDir("relative/path");
      // Platform-agnostic path check
      const normalized = result.replace(/\\/g, "/");
      expect(normalized).toContain("relative/path");
      expect(normalized).toContain(process.cwd().replace(/\\/g, "/"));
    });
  });

  describe("formatBytes", () => {
    it("should format bytes correctly", () => {
      expect(formatBytes(500)).toBe("500B");
      expect(formatBytes(1024)).toBe("1.0KB");
      expect(formatBytes(1536)).toBe("1.5KB");
      expect(formatBytes(1024 * 1024)).toBe("1.0MB");
      expect(formatBytes(1.5 * 1024 * 1024)).toBe("1.5MB");
    });
  });

  describe("formatDuration", () => {
    it("should format durations correctly", () => {
      expect(formatDuration(500)).toBe("500ms");
      expect(formatDuration(1500)).toBe("1.5s");
      expect(formatDuration(60000)).toBe("1.0m");
      expect(formatDuration(90000)).toBe("1.5m");
    });
  });
});