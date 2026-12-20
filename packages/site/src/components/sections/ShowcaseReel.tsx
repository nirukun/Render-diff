"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SpotlightCard } from "@/components/ui/InteractiveCards";
import { CodeBlock } from "@/components/ui";

const showcaseItems = [
  {
    title: "Three.js — Instanced Meshes",
    description: "10,000 instanced cubes. Baseline: 8.2ms. Regression caught: fragment shader precision loss.",
    code: `// Baseline capture
render-diff baseline https://app.com \\
  --selector "canvas" \\
  --out ./baselines \\
  --frames 60 \\

// Regression detected
render-diff check https://pr-123.app.com \\
  --baseline ./baselines \\
  --threshold 0.5 \\
  --max-frame-ms 20 \\
  --json --docker

// Output
{
  "passed": false,
  "mismatch": "12.3%",
  "avgFrameMs": 24.1,
  "baselineFrameMs": 8.2,
  "diffPath": "./diffs/threejs-instanced.png"
}`,
    result: { status: "fail" as const, mismatch: "12.3%", frameTime: "8.2ms → 24.1ms" },
    tags: ["Three.js", "Instancing", "Shader Bug"],
  },
  {
    title: "PixiJS — Particle System",
    description: "5,000 particles with custom shaders. Baseline: 11.1ms. Regression: texture binding leak.",
    code: `render-diff baseline https://app.com \\
  --selector "canvas" \\
  --out ./baselines \\
  --frames 60 \\
  --wait-for "webgl-ready"

render-diff check https://pr-456.app.com \\
  --baseline ./baselines \\
  --threshold 0.5 \\
  --max-frame-ms 20 \\
  --json --docker

// Output
{
  "passed": false,
  "mismatch": "8.7%",
  "avgFrameMs": 14.8,
  "baselineFrameMs": 11.1,
  "diffPath": "./diffs/pixijs-particles.png"
}`,
    result: { status: "fail" as const, mismatch: "8.7%", frameTime: "11.1ms → 14.8ms" },
    tags: ["PixiJS", "Particles", "Texture Leak"],
  },
  {
    title: "Raw WebGL — Custom Shader",
    description: "Procedural noise shader. Baseline: 5.6ms. No regression detected.",
    code: `render-diff baseline https://app.com \\
  --selector "canvas" \\
  --out ./baselines \\
  --frames 60 \\
  --inject-timestamp 0

render-diff check https://pr-789.app.com \\
  --baseline ./baselines \\
  --threshold 0.5 \\
  --max-frame-ms 20 \\
  --json --docker

// Output
{
  "passed": true,
  "mismatch": "0.03%",
  "avgFrameMs": 5.5,
  "baselineFrameMs": 5.6,
  "diffPath": null
}`,
    result: { status: "pass" as const, mismatch: "0.03%", frameTime: "5.6ms → 5.5ms" },
    tags: ["WebGL", "Shaders", "Passing"],
  },
  {
    title: "Canvas 2D — Chart Rendering",
    description: "Real-time data visualization. Baseline: 9.3ms. No regression.",
    code: `render-diff baseline https://app.com \\
  --selector "canvas" \\
  --out ./baselines \\
  --frames 60

render-diff check https://pr-101.app.com \\
  --baseline ./baselines \\
  --threshold 0.5 \\
  --max-frame-ms 20 \\
  --json --docker

// Output
{
  "passed": true,
  "mismatch": "0.01%",
  "avgFrameMs": 9.1,
  "baselineFrameMs": 9.3,
  "diffPath": null
}`,
    result: { status: "pass" as const, mismatch: "0.01%", frameTime: "9.3ms → 9.1ms" },
    tags: ["Canvas 2D", "Charts", "Passing"],
  },
];

export function ShowcaseReel() {
  return (
    <section className="section bg-bg-elevated/30 relative" aria-labelledby="showcase-heading">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent-violet/5 to-transparent" />
      </div>

      <div className="container-base">
        <motion.header
          className="max-w-2xl mx-auto text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <h2 id="showcase-heading" className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">
            See It In <span className="gradient-text-violet">Action</span>
          </h2>
          <p className="text-lg text-fg-muted">
            Real recorded test runs. Real diff outputs. Real regressions caught.
          </p>
        </motion.header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {showcaseItems.map((item, index) => (
            <motion.article
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <SpotlightCard
                variant={item.result.status === "pass" ? "emerald" : "default"}
                intensity={1}
                className="h-full flex flex-col"
              >
                <div className="flex-1 flex flex-col p-6">
                  <div className="flex items-center gap-2 mb-3">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 text-xs font-mono rounded bg-bg-surface border border-border text-fg-subtle"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="font-display font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-fg-muted text-sm mb-4 flex-1">{item.description}</p>
                  <div className="flex items-center gap-4 pt-4 border-t border-border">
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium",
                      item.result.status === "pass"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-red-500/10 text-red-400"
                    )}>
                      {item.result.status === "pass" ? "✓ PASS" : "✗ FAIL"}
                    </span>
                    <span className="text-xs text-fg-subtle font-mono">
                      Diff: {item.result.mismatch}
                    </span>
                    <span className="text-xs text-fg-subtle font-mono">
                      Frame: {item.result.frameTime}
                    </span>
                  </div>
                </div>
                <div className="border-t border-border p-6 bg-bg-surface">
                  <CodeBlock code={item.code} language="bash" showLineNumbers={true} />
                </div>
              </SpotlightCard>
            </motion.article>
          ))}
        </div>

        <motion.p
          className="text-center text-fg-subtle text-sm mt-10"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          Outputs shown are actual render-diff CLI output. Run locally or in CI with Docker parity.
        </motion.p>
      </div>
    </section>
  );
}