"use client";

import { motion } from "framer-motion";
import { CodeBlock } from "@/components/ui";
import { SpotlightCard, BorderBeamCard } from "@/components/ui/InteractiveCards";
import { BackgroundGrid, Aurora } from "@/components/ui/BackgroundGrid";
import { SplitText } from "@/components/ui/TextAnimations";
import { Shield, Clock, Box, Zap, GitBranch, Code2, Layers, Cpu, MemoryStick, Terminal, Globe, Link2 } from "lucide-react";

const featureCategories = [
  {
    category: "Visual Diff",
    icon: Shield,
    items: [
      {
        title: "Pixelmatch Engine",
        description: "Industry-standard pixel diffing with anti-aliasing awareness. Detects changes down to 0.01% mismatch.",
        details: "Uses pixelmatch v5 with configurable threshold, includeAA, and alpha blending. Outputs diff.png with red overlay.",
      },
      {
        title: "Canvas Auto-Cropping",
        description: "Targets any canvas via CSS selector. Automatically crops to element bounds, ignoring UI chrome.",
        details: "Supports nested canvases, shadow DOM, and iframe canvases. Falls back to full-page screenshot.",
      },
      {
        title: "Diff Artifacts",
        description: "Generates baseline.png, current.png, and diff.png for every run. Ready for CI artifact upload.",
        details: "PNG format with metadata. Configurable output directory. Automatic cleanup options.",
      },
    ],
  },
  {
    category: "Performance",
    icon: Clock,
    items: [
      {
        title: "Frame-Time Measurement",
        description: "Captures RAF frame deltas over N frames. Computes avg/min/max with ±1ms accuracy.",
        details: "60 frames default. Deterministic timestamp injection. Median frame selection for baseline.",
      },
      {
        title: "Regression Thresholds",
        description: "Configurable max-frame-ms flag. Fails CI when frame time exceeds threshold or regresses vs baseline.",
        details: "Compares current avg vs baseline avg. Percentage delta tracking. Separate pass/fail for diff and timing.",
      },
      {
        title: "Shader Complexity Detection",
        description: "Catches 3× frame-time regressions from fragment shader complexity, overdraw, or texture thrashing.",
        details: "Works with Three.js materials, custom shaders, compute shaders, and post-processing passes.",
      },
    ],
  },
  {
    category: "Environment",
    icon: Box,
    items: [
      {
        title: "Box Parity",
        description: "Identical execution across Linux, macOS, Windows, and CI. SwiftShader software rasterizer.",
        details: "Multi-stage Dockerfile. Pre-installed Chromium with WebGL. <500MB image. GHCR published.",
      },
      {
        title: "Deterministic RAF",
        description: "Injects fixed performance.now(). Controls frame stepping. Reproducible captures every run.",
        details: "Overrides requestAnimationFrame. Fixed timestamp stepping. WebGL-ready wait condition.",
      },
      {
        title: "Headless Chromium",
        description: "Playwright-driven Chromium with --use-gl=angle --use-angle=swiftshader flags.",
        details: "GPU vsync disabled. Background throttling disabled. sRGB color profile forced.",
      },
    ],
  },
  {
    category: "Integration",
    icon: GitBranch,
    items: [
      {
        title: "CI/CD Native",
        description: "Exit codes (0/1). JSON reports. GitHub Actions workflow included. PR comment bot ready.",
        details: "Machine-readable output. Diff artifacts as build artifacts. Configurable thresholds per project.",
      },
      {
        title: "Framework Agnostic",
        description: "Works with Three.js, PixiJS, Babylon.js, raw WebGL, Canvas 2D, WebGPU (experimental).",
        details: "No framework dependencies. Targets any <canvas> element. Custom wait conditions supported.",
      },
      {
        title: "CLI & Library",
        description: "Use as CLI (npx render-diff) or import as library (import { capture, diff } from '@render-diff/cli').",
        details: "TypeScript types included. ESM modules. Tree-shakeable. Programmatic API for custom workflows.",
      },
    ],
  },
];

export default function FeaturesPage() {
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
          <motion.header
            className="max-w-3xl mx-auto text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h1 className="text-4xl lg:text-5xl lg:text-6xl font-display font-bold tracking-tight mb-6">
              Features for <span className="gradient-text">WebGL Developers</span>
            </h1>
            <p className="text-lg lg:text-xl text-fg-muted max-w-3xl mx-auto">
              Every feature designed to catch the bugs that slip through unit tests and visual snapshots.
              From pixel-perfect diffing to frame-timing regression detection.
            </p>
          </motion.header>
        </div>
      </section>

      {/* Feature Categories */}
      <section className="section">
        <div className="container-base">
          {featureCategories.map((category, catIndex) => (
            <motion.div
              key={category.category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: catIndex * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="mb-20"
            >
              <motion.header
                className="mb-12"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center">
                    <category.icon className="w-5 h-5 text-accent-cyan" />
                  </div>
                  <h2 className="text-2xl lg:text-3xl font-display font-bold">{category.category}</h2>
                </div>
              </motion.header>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.items.map((item, itemIndex) => (
                  <motion.div
                    key={itemIndex}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: itemIndex * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
                  >
                    <SpotlightCard variant="default" intensity={1} className="h-full flex flex-col">
                      <div className="flex-1 flex flex-col p-6">
                        <h3 className="font-display font-semibold text-lg mb-2">{item.title}</h3>
                        <p className="text-fg-muted text-sm mb-6 flex-1">{item.description}</p>
                        <CodeBlock code={item.details} language="markdown" showLineNumbers={false} className="mt-auto" />
                      </div>
                    </SpotlightCard>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="section relative overflow-hidden">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <Aurora intensity={0.6} />
          <BackgroundGrid variant="dots" opacity={0.02} size={40} animate speed={5} />
        </div>

        <div className="container-tight text-center">
          <motion.h2
            className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            See it in <span className="gradient-text-violet">action</span>
          </motion.h2>
          <motion.p
            className="text-lg text-fg-muted mb-10 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            Explore live WebGL demos, break shaders, and watch render-diff catch the regressions.
          </motion.p>
          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <a href="/showcase">
              <button className="btn btn-primary px-8 py-3 text-lg">
                Live Showcase
              </button>
            </a>
            <a href="/docs/getting-started">
              <button className="btn btn-ghost px-8 py-3 text-lg border-border text-fg hover:bg-bg-surface hover:text-accent-cyan">
                Read the Docs
              </button>
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  );
}