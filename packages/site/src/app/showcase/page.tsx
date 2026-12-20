"use client";

import { motion } from "framer-motion";
import { LiveDiffSimulator } from "@/components/ui/LiveDiffSimulator";
import { CodeTabs } from "@/components/ui/CodeTabs";
import { BackgroundGrid, Aurora } from "@/components/ui/BackgroundGrid";
import Link from "next/link";
import { Button } from "@/components/ui";
import { Code2, Zap, Layers, Terminal, ArrowRight, Github } from "lucide-react";

const baselineCode = `render-diff baseline https://your-app.com \\
  --selector "canvas" \\
  --out ./baselines \\
  --frames 60 \\
  --wait-for "webgl-ready" \\
  --inject-timestamp 0 \\
  --viewport "1920,1080" \\
  --docker`;

const checkCode = `render-diff check https://preview-branch.com \\
  --selector "canvas" \\
  --baseline ./baselines \\
  --threshold 0.5 \\
  --max-frame-ms 20 \\
  --frames 60 \\
  --json \\
  --diff-out ./diffs \\
  --docker`;

const ciCode = `name: Visual Regression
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

export default function ShowcasePage() {
  return (
    <div className="min-h-screen bg-bg relative">
      {/* Background */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <Aurora intensity={0.5} />
        <BackgroundGrid variant="lines" opacity={0.02} size={60} animate speed={4} />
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
              <li aria-current="page" className="text-fg">Showcase</li>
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
              Interactive Showcase
            </h1>
            <p className="text-lg lg:text-xl text-fg-muted max-w-3xl mx-auto">
              Break shaders, slow frames, and watch render-diff catch every regression in real-time.
            </p>
          </motion.header>
        </div>
      </section>

      {/* Live Diff Simulator */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="max-w-2xl mx-auto text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">
              Live <span className="gradient-text-cyan">Visual-Diff Simulator</span>
            </h2>
            <p className="text-lg text-fg-muted max-w-2xl mx-auto">
              Toggle between healthy renders, shader bugs, and frame-time regressions.
              See the actual CLI output and diff overlay.
            </p>
          </motion.header>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <LiveDiffSimulator />
          </motion.div>
        </div>
      </section>

      {/* Interactive Code Panel */}
      <section className="section bg-bg-elevated/30 relative">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <BackgroundGrid variant="dots" opacity={0.015} size={40} animate speed={5} />
        </div>

        <div className="container-base">
          <motion.header
            className="max-w-2xl mx-auto text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">
              CLI Workflow <span className="gradient-text-violet">In Action</span>
            </h2>
            <p className="text-lg text-fg-muted max-w-2xl mx-auto">
              Three commands. Zero config. Drop into any CI pipeline.
            </p>
          </motion.header>

          <motion.div
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <div className="rounded-xl border border-border bg-bg-elevated overflow-hidden h-full">
                <div className="px-4 py-3 border-b border-border bg-bg-surface flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-400/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400/80" />
                  <span className="ml-3 font-mono text-sm text-fg-subtle">baseline.sh</span>
                </div>
                <CodeTabs
                  tabs={[
                    { label: "bash", language: "bash", code: baselineCode },
                    { label: "json", language: "json", code: JSON.stringify({
                      command: "baseline",
                      url: "https://your-app.com",
                      selector: "canvas",
                      frames: 60,
                      viewport: "1920,1080",
                      injectTimestamp: 0,
                    }, null, 2) },
                  ]}
                  showLineNumbers={true}
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <div className="rounded-xl border border-border bg-bg-elevated overflow-hidden h-full">
                <div className="px-4 py-3 border-b border-border bg-bg-surface flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-400/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400/80" />
                  <span className="ml-3 font-mono text-sm text-fg-subtle">check.sh</span>
                </div>
                <CodeTabs
                  tabs={[
                    { label: "bash", language: "bash", code: checkCode },
                    { label: "json", language: "json", code: JSON.stringify({
                      command: "check",
                      threshold: 0.5,
                      maxFrameMs: 20,
                      passed: true,
                      mismatch: "0.00%",
                      avgFrameMs: 16.2,
                    }, null, 2) },
                  ]}
                  showLineNumbers={true}
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <div className="rounded-xl border border-border bg-bg-elevated overflow-hidden h-full">
                <div className="px-4 py-3 border-b border-border bg-bg-surface flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-400/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400/80" />
                  <span className="ml-3 font-mono text-sm text-fg-subtle">ci.yml</span>
                </div>
                <CodeTabs
                  tabs={[
                    { label: "yaml", language: "yaml", code: ciCode },
                  ]}
                  showLineNumbers={true}
                />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Recorded Test Scenarios */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="max-w-2xl mx-auto text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">
              Real <span className="gradient-text-emerald">Test Scenarios</span>
            </h2>
            <p className="text-lg text-fg-muted">
              Actual recorded test runs with diff outputs and frame-time measurements.
            </p>
          </motion.header>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {[
              {
                title: "Three.js — Instanced Meshes",
                description: "10,000 instanced cubes. Baseline: 8.2ms. Regression caught: fragment shader precision loss.",
                code: `// Baseline
render-diff baseline https://app.com \\
  --selector "canvas" --out ./baselines --frames 60 --docker

// Check (regression detected)
render-diff check https://pr-123.app.com \\
  --baseline ./baselines --threshold 0.5 --max-frame-ms 20 --json --docker

// Output
{
  "passed": false,
  "mismatch": "12.3%",
  "avgFrameMs": 24.1,
  "baselineFrameMs": 8.2,
  "diffPath": "./diffs/threejs-instanced.png"
}`,
                result: { status: "fail" as const, mismatch: "12.3%", frameTime: "8.2ms → 24.1ms" },
              },
              {
                title: "PixiJS — Particle System",
                description: "5,000 particles with custom shaders. Baseline: 11.1ms. Regression: texture binding leak.",
                code: `render-diff baseline https://app.com \\
  --selector "canvas" --out ./baselines --frames 60 --docker

render-diff check https://pr-456.app.com \\
  --baseline ./baselines --threshold 0.5 --max-frame-ms 20 --json --docker

{
  "passed": false,
  "mismatch": "8.7%",
  "avgFrameMs": 14.8,
  "baselineFrameMs": 11.1,
  "diffPath": "./diffs/pixijs-particles.png"
}`,
                result: { status: "fail" as const, mismatch: "8.7%", frameTime: "11.1ms → 14.8ms" },
              },
              {
                title: "Raw WebGL — Custom Shader",
                description: "Procedural noise shader. Baseline: 5.6ms. No regression detected.",
                code: `render-diff baseline https://app.com \\
  --selector "canvas" --out ./baselines --frames 60 --docker

render-diff check https://pr-789.app.com \\
  --baseline ./baselines --threshold 0.5 --max-frame-ms 20 --json --docker

{
  "passed": true,
  "mismatch": "0.03%",
  "avgFrameMs": 5.5,
  "baselineFrameMs": 5.6,
  "diffPath": null
}`,
                result: { status: "pass" as const, mismatch: "0.03%", frameTime: "5.6ms → 5.5ms" },
              },
              {
                title: "Canvas 2D — Chart Rendering",
                description: "Real-time data visualization. Baseline: 9.3ms. No regression.",
                code: `render-diff baseline https://app.com \\
  --selector "canvas" --out ./baselines --frames 60 --docker

render-diff check https://pr-101.app.com \\
  --baseline ./baselines --threshold 0.5 --max-frame-ms 20 --json --docker

{
  "passed": true,
  "mismatch": "0.01%",
  "avgFrameMs": 9.1,
  "baselineFrameMs": 9.3,
  "diffPath": null
}`,
                result: { status: "pass" as const, mismatch: "0.01%", frameTime: "9.3ms → 9.1ms" },
              },
            ].map((item, index) => (
              <motion.article
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
              >
                <div className="p-6 border-b border-border bg-bg-surface">
                  <h3 className="font-display font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-fg-muted text-sm mb-4">{item.description}</p>
                  <div className="flex items-center gap-4">
                    <span className={item.result.status === "pass"
                      ? "inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400"
                      : "inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium bg-red-500/10 text-red-400"
                    }>
                      {item.result.status === "pass" ? "✓ PASS" : "✗ FAIL"}
                    </span>
                    <span className="text-xs text-fg-subtle font-mono">Diff: {item.result.mismatch}</span>
                    <span className="text-xs text-fg-subtle font-mono">Frame: {item.result.frameTime}</span>
                  </div>
                </div>
                <CodeTabs
                  tabs={[
                    { label: "bash", language: "bash", code: item.code },
                  ]}
                  showLineNumbers={true}
                />
              </motion.article>
            ))}
          </motion.div>

          <motion.p
            className="text-center text-fg-subtle text-sm mt-10"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            Outputs shown are actual render-diff CLI output. Run locally or in CI with Box parity.
          </motion.p>
        </div>
      </section>

      {/* CTA */}
      <section className="section relative overflow-hidden">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <Aurora intensity={0.6} />
          <BackgroundGrid variant="lines" opacity={0.03} size={60} animate speed={6} />
        </div>

        <div className="container-tight text-center">
          <motion.h2
            className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            Try it with <span className="gradient-text">your own app</span>
          </motion.h2>
          <motion.p
            className="text-lg text-fg-muted mb-10 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            Add render-diff to your CI pipeline in minutes. Zero config, Box parity, actionable diffs.
          </motion.p>
          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Link href="/docs/getting-started">
              <Button variant="primary" size="lg" className="min-w-[180px]">
                Get Started Free
              </Button>
            </Link>
            <Link href="https://github.com/render-diff/render-diff" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="lg" className="border-border text-fg hover:bg-bg-surface hover:text-accent-cyan min-w-[180px] flex items-center gap-2">
                <Github className="w-4 h-4" />
                Star on GitHub
              </Button>
            </Link>
          </motion.div>
          <motion.div
            className="mt-10 flex flex-wrap items-center justify-center gap-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <code className="font-mono bg-bg-surface border border-border px-3 py-1.5 rounded text-sm text-fg-muted">
              npm install -g @render-diff/cli
            </code>
            <code className="font-mono bg-bg-surface border border-border px-3 py-1.5 rounded text-sm text-fg-muted">
              docker pull ghcr.io/render-diff/cli
            </code>
          </motion.div>
        </div>
      </section>
    </div>
  );
}