/**
 * Docker build and run helpers for deterministic execution
 */
import { spawn } from "child_process";
import type { DockerOptions } from "../types.js";
import { randomUUID } from "crypto";

export interface DockerRunOptions {
  image: string;
  args: string[];
  workDir: string;
  env?: Record<string, string>;
}

export async function buildDockerImage(
  dockerfilePath: string,
  tag: string,
  contextPath: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn("docker", ["build", "-t", tag, "-f", dockerfilePath, contextPath], {
      stdio: "inherit",
    });

    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Docker build failed with code ${code}`));
    });

    proc.on("error", reject);
  });
}

export async function runDockerContainer(options: DockerRunOptions): Promise<{ exitCode: number; stdout: string; stderr: string }> {
  const containerName = `render-diff-${randomUUID().slice(0, 8)}`;

  const dockerArgs = [
    "run",
    "--rm",
    "--name",
    containerName,
    "-v",
    `${options.workDir}:/work`,
    "-w",
    "/work",
    ...Object.entries(options.env || {}).flatMap(([k, v]) => ["-e", `${k}=${v}`]),
    options.image,
    ...options.args,
  ];

  return new Promise((resolve, reject) => {
    let stdout = "";
    let stderr = "";

    const proc = spawn("docker", dockerArgs, { stdio: ["ignore", "pipe", "pipe"] });

    if (proc.stdout) {
      proc.stdout.on("data", (data: Buffer) => {
        stdout += data.toString();
      });
    }

    if (proc.stderr) {
      proc.stderr.on("data", (data: Buffer) => {
        stderr += data.toString();
      });
    }

    proc.on("close", (code) => {
      resolve({ exitCode: code ?? 1, stdout, stderr });
    });

    proc.on("error", reject);
  });
}

export async function ensureDockerImage(image: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn("docker", ["image", "inspect", image], { stdio: "ignore" });
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Docker image not found: ${image}`));
    });
    proc.on("error", reject);
  });
}

export function getDefaultDockerImage(): string {
  return "ghcr.io/render-diff/cli:latest";
}

export function parseDockerOptions(enabled: boolean, image?: string, workDir?: string): DockerOptions {
  return {
    enabled,
    image: image || getDefaultDockerImage(),
    workDir: workDir || process.cwd(),
  };
}