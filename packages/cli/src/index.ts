/**
 * render-diff CLI entry point
 */
import { Command } from "commander";
import { createBaselineCommand } from "./commands/baseline.js";
import { createCheckCommand } from "./commands/check.js";
import { formatHelp } from "./report/terminal.js";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
interface PackageJson {
  version: string;
}
const packageJson = JSON.parse(readFileSync(join(__dirname, "..", "package.json"), "utf-8")) as PackageJson;
const version = packageJson.version;

const program = new Command("render-diff")
  .name("render-diff")
  .description("Visual regression & frame-timing for WebGL, Three.js, PixiJS, and Canvas")
  .version(version)
  .addHelpText("after", "\nFor more information, visit: https://github.com/render-diff/render-diff");

// Add commands
program.addCommand(createBaselineCommand());
program.addCommand(createCheckCommand());

// Custom help
program.on("--help", () => {
  console.log(formatHelp());
});

// Parse arguments
program.parseAsync(process.argv).catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});

// Handle unhandled rejections
process.on("unhandledRejection", (reason: unknown) => {
  console.error("Unhandled rejection:", reason);
  process.exit(1);
});