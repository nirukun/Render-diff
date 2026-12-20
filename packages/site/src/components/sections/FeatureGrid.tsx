"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CodeBlock } from "@/components/ui";
import { SpotlightCard } from "@/components/ui/InteractiveCards";
import { Zap, GitBranch, Box, Clock, Shield, Code2 } from "lucide-react";

const features = [
  {
    title: "Pixel-Perfect Diffing",
    description: "Sub-pixel accuracy with pixelmatch. Detect 0.01% mismatches. Anti-aliasing aware. Generates diff.png with red overlays.",
    code: `$ render-diff check https://app.com \\
  --baseline ./baselines \\
  --threshold 0.5 \\
  --docker`,
    icon: Shield,
    variant: "default" as const,
  },
  {
    title: "Frame-Timing Regression",
    description: "Capture RAF frame deltas over N frames. Compare against baseline. Flag 3× regressions from shader complexity.",
    code: `$ render-diff check https://app.com \\
  --baseline ./baselines \\
  --max-frame-ms 20 \\
  --docker`,
    icon: Clock,
    variant: "violet" as const,
  },
  {
    title: "Deterministic Timestamp Injection",
    description: "Inject fixed timestamps into WebGL contexts. Eliminate time-based variance. Reproducible shader animations.",
    code: `$ render-diff baseline https://app.com \\
  --selector "canvas" \\
  --inject-timestamp 0 \\
  --docker`,
    icon: Zap,
    variant: "emerald" as const,
  },
  {
    title: "Box SwiftShader Parity",
    description: "Identical runs on Linux, macOS, Windows, and CI. SwiftShader fallback. No 'works on my machine' for WebGL.",
    code: `$ docker run --rm -v $(pwd):/work \\
  ghcr.io/render-diff/cli:latest \\
  check https://app.com --baseline /work/baselines`,
    icon: Box,
    variant: "default" as const,
  },
  {
    title: "CI/CD Exit Codes",
    description: "Exit 0 on pass, 1 on diff/frame regression. JSON output for pipeline integration. Works with GitHub Actions, GitLab, CircleCI.",
    code: `$ render-diff check https://app.com \\
  --baseline ./baselines \\
  --json --docker \\
  --fail-on-diff --fail-on-frame`,
    icon: GitBranch,
    variant: "violet" as const,
  },
  {
    title: "WebGL Context Capture",
    description: "Automatically detect and capture WebGL/Canvas contexts. Support for Three.js, PixiJS, raw WebGL, and Canvas 2D.",
    code: `$ render-diff baseline https://app.com \\
  --selector "canvas" \\
  --wait-for "webgl-ready" \\
  --frames 60 --docker`,
    icon: Code2,
    variant: "emerald" as const,
  },
];

export function FeatureGrid() {
  return (
    <section className="section bg-bg-elevated/30 relative" aria-labelledby="features-heading">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent-cyan/5 to-transparent" />
      </div>

      <div className="container-base">
        <motion.header
          className="max-w-2xl mx-auto text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <h2 id="features-heading" className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">
            Built for <span className="gradient-text">WebGL Developers</span>
          </h2>
          <p className="text-lg text-fg-muted">
            Every feature designed to catch the bugs that slip through unit tests and visual snapshots.
          </p>
        </motion.header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <SpotlightCard variant={feature.variant} intensity={1} className="h-full flex flex-col">
                <div className="flex-1 flex flex-col p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center">
                      <feature.icon className="w-5 h-5 text-accent-cyan" />
                    </div>
                    <h3 className="font-display font-semibold text-lg text-fg">{feature.title}</h3>
                  </div>
                  <p className="text-fg-muted text-sm mb-6 flex-1">{feature.description}</p>
                  <CodeBlock code={feature.code} language="bash" showLineNumbers={false} className="mt-auto" />
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}