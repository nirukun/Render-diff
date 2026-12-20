"use client";

import { motion } from "framer-motion";
import { CodeTabs } from "@/components/ui/CodeTabs";
import { BackgroundGrid } from "@/components/ui/BackgroundGrid";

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

export function Workflow() {
  return (
    <section className="section relative" aria-labelledby="workflow-heading">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <BackgroundGrid variant="dots" opacity={0.02} size={50} animate speed={4} />
      </div>

      <div className="container-base">
        <motion.header
          className="max-w-2xl mx-auto text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <h2 id="workflow-heading" className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">
            Two Commands. <span className="gradient-text">Zero Config.</span>
          </h2>
          <p className="text-lg text-fg-muted">
            Drop into any CI pipeline. Baseline on main, verify on every PR.
          </p>
        </motion.header>

        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent-cyan" />
              1. Capture Baseline
            </h3>
            <CodeTabs
              tabs={[
                { label: "bash", language: "bash", code: baselineCode, filename: "baseline.sh" },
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
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent-violet" />
              2. Verify in CI
            </h3>
            <CodeTabs
              tabs={[
                { label: "bash", language: "bash", code: checkCode, filename: "check.sh" },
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
          transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <h3 className="text-lg font-semibold mb-4 text-center flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent-emerald" />
            GitHub Actions Workflow
          </h3>
          <CodeTabs
            tabs={[
              { label: "yaml", language: "yaml", code: ciCode, filename: ".github/workflows/visual-regression.yml" },
            ]}
            showLineNumbers={true}
          />
        </motion.div>
      </div>
    </section>
  );
}