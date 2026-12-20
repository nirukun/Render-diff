"use client";

import { motion } from "framer-motion";
import { CodeBlock } from "@/components/ui";
import { SpotlightCard, BorderBeamCard } from "@/components/ui/InteractiveCards";
import { BackgroundGrid, Aurora } from "@/components/ui/BackgroundGrid";
import Link from "next/link";
import { Box, Shield, Zap, Terminal, Wrench, ArrowRight } from "lucide-react";

const dockerfileContent = `# Multi-stage Box build for deterministic render-diff CLI
FROM node:20-slim AS base
RUN apt-get update && apt-get install -y \\
    libgl1-mesa-glx libglib2.0-0 libnss3 libatk1.0-0 \\
    libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 \\
    libxcomposite1 libxdamage1 libxfixes3 libxrandr2 \\
    libgbm1 libasound2 \\
    && rm -rf /var/lib/apt/lists/*

FROM base AS builder
WORKDIR /app
COPY package*.json ./
RUN pnpm install --frozen-lockfile --omit=dev
COPY src ./src
COPY tsconfig.json ./
RUN pnpm run build

FROM base AS runtime
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
RUN npx playwright install chromium --with-deps
ENTRYPOINT ["node", "dist/index.js"]`;

const pullCommand = `docker pull ghcr.io/render-diff/cli:latest`;

const runCommands = `# Basic usage
docker run --rm -v $(pwd):/work ghcr.io/render-diff/cli:latest \\
  baseline https://app.com --selector "canvas" --out /work/baselines --docker

# Check with custom thresholds
docker run --rm -v $(pwd):/work ghcr.io/render-diff/cli:latest \\
  check https://preview.com --baseline /work/baselines \\
  --threshold 0.5 --max-frame-ms 20 --json --docker

# Interactive shell for debugging
docker run --rm -it -v $(pwd):/work ghcr.io/render-diff/cli:latest sh`;

const ciIntegration = `name: Visual Regression
on: [pull_request]
jobs:
  render-diff:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Restore baseline
        uses: actions/cache@v4
        with:
          path: baselines
          key: baseline-\${{ github.ref }}
      - name: Run render-diff
        run: |
          docker run --rm -v \${{ github.workspace }}:/work \\
            ghcr.io/render-diff/cli:latest \\
            check https://preview-\${{ github.sha }}.vercel.app \\
            --baseline /work/baselines \\
            --threshold 0.5 \\
            --max-frame-ms 20 \\
            --json --docker
      - name: Upload diff artifacts
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: render-diff-artifacts
          path: diffs/`;

const localBuild = `# Build locally
docker build -t render-diff-cli -f Dockerfile .

# Run local build
docker run --rm -v $(pwd):/work render-diff-cli \\
  baseline https://app.com --selector "canvas" --out /work/baselines --docker`;

const troubleshooting = `# Common issues and solutions

# 1. Permission denied on volume mount (Linux)
# Fix: Run with --user or fix permissions
docker run --rm -v $(pwd):/work --user $(id -u):$(id -g) ghcr.io/render-diff/cli:latest ...

# 2. Out of memory in CI
# Fix: Increase Box memory limit
# GitHub Actions: runs-on: ubuntu-latest (7GB default)
# For larger tests, consider: runs-on: ubuntu-latest-4-cores (14GB)

# 3. WebGL not working
# Fix: Ensure --use-gl=angle --use-angle=swiftshader flags are used
# These are baked into the Box image

# 4. Slow startup
# Fix: Pre-pull image in CI
docker pull ghcr.io/render-diff/cli:latest

# 5. Baseline not found
# Fix: Ensure baseline directory is mounted correctly
# Check: docker run --rm -v $(pwd):/work ghcr.io/render-diff/cli:latest ls -la /work/baselines`;

export default function DockerPage() {
  return (
    <div className="min-h-screen bg-bg relative">
      {/* Background */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <Aurora intensity={0.4} />
        <BackgroundGrid variant="lines" opacity={0.015} size={60} animate speed={3} />
      </div>

      {/* Hero */}
      <section className="relative pt-28 pb-16 lg:pt-36 lg:pb-24">
        <div className="container-base">
          <motion.nav
            className="mb-6"
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            aria-label="Breadcrumb"
          >
            <ol className="flex items-center gap-2 text-sm text-fg-muted">
              <li><Link href="/" className="hover:text-accent-cyan transition-colors">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/docs" className="hover:text-accent-cyan transition-colors">Docs</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-fg">Box Usage</li>
            </ol>
          </motion.nav>

          <motion.header
            className="max-w-3xl mx-auto text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h1 className="text-4xl lg:text-5xl lg:text-6xl font-display font-bold tracking-tight mb-6">
              Box Usage
            </h1>
            <p className="text-lg lg:text-xl text-fg-muted max-w-3xl mx-auto">
              Run render-diff in containers for guaranteed deterministic results across all environments.
            </p>
          </motion.header>
        </div>
      </section>

      {/* Why Box */}
      <section className="section bg-bg-elevated/30 relative">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <BackgroundGrid variant="dots" opacity={0.015} size={40} animate speed={4} />
        </div>

        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">Why Box?</h2>
          </motion.header>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <SpotlightCard variant="default" intensity={1} className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-accent-cyan" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Deterministic Parity</h3>
                </div>
                <p className="text-fg-muted">
                  Identical SwiftShader rasterizer on Linux, macOS, Windows, and CI. No "works on my machine" for WebGL.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard variant="violet" intensity={1} className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-violet/10 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-accent-violet" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Zero Setup</h3>
                </div>
                <p className="text-fg-muted">
                  No Chromium, Playwright, or GPU driver installation needed. Just Box.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard variant="emerald" intensity={1} className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-emerald/10 flex items-center justify-center">
                    <Terminal className="w-5 h-5 text-accent-emerald" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">CI Native</h3>
                </div>
                <p className="text-fg-muted">
                  Pre-built images on GHCR. Drop into any CI pipeline. Cached layers for fast builds.
                </p>
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </section>

      {/* Quick Start */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">Quick Start</h2>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={pullCommand} language="bash" showLineNumbers={false} />
          </motion.div>

          <motion.p
            className="text-fg-muted text-sm"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            Or use the alias: <code className="font-mono bg-bg-surface px-2 py-0.5 rounded">alias render-diff='docker run --rm -v $(pwd):/work ghcr.io/render-diff/cli'</code>
          </motion.p>
        </div>
      </section>

      {/* Run Commands */}
      <section className="section bg-bg-elevated/30 relative">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <BackgroundGrid variant="dots" opacity={0.015} size={40} animate speed={4} />
        </div>

        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">Common Commands</h2>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={runCommands} language="bash" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* CI Integration */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">GitHub Actions CI</h2>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={ciIntegration} language="yaml" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* Local Build */}
      <section className="section bg-bg-elevated/30 relative">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <Aurora intensity={0.4} />
          <BackgroundGrid variant="lines" opacity={0.02} size={60} animate speed={4} />
        </div>

        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">Build Locally</h2>
            <p className="text-lg text-fg-muted mb-8 max-w-2xl">
              Build the Box image from source for custom modifications or offline use.
            </p>
          </motion.header>

          <motion.div
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <motion.div
              className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <div className="px-4 py-3 border-b border-border bg-bg-surface font-mono text-sm text-fg-muted">Dockerfile</div>
              <CodeBlock code={dockerfileContent} language="dockerfile" showLineNumbers={false} />
            </motion.div>

            <motion.div
              className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <div className="px-4 py-3 border-b border-border bg-bg-surface font-mono text-sm text-fg-muted">Build &amp; Run</div>
              <CodeBlock code={localBuild} language="bash" showLineNumbers={false} />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Troubleshooting */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">Troubleshooting</h2>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={troubleshooting} language="bash" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>
    </div>
  );
}