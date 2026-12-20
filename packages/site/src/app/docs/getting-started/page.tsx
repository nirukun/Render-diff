"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { CodeBlock } from "@/components/ui";
import { SpotlightCard, BorderBeamCard } from "@/components/ui/InteractiveCards";
import { BackgroundGrid, Aurora } from "@/components/ui/BackgroundGrid";
import { Button } from "@/components/ui";
import { Terminal, Box, CheckCircle2, ArrowRight, Layers, Zap } from "lucide-react";

const installCode = `# Option 1: Box (recommended - guaranteed parity)
docker pull ghcr.io/render-diff/cli:latest
alias render-diff='docker run --rm -v $(pwd):/work ghcr.io/render-diff/cli'

# Option 2: npm global (requires Chromium + WebGL)
npm install -g @render-diff/cli`;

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

export default function GettingStartedPage() {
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
              <li aria-current="page" className="text-fg">Getting Started</li>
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
              Getting Started
            </h1>
            <p className="text-lg lg:text-xl text-fg-muted max-w-3xl mx-auto">
              Set up render-diff in 5 minutes. Choose Box for guaranteed parity or npm for local development.
            </p>
          </motion.header>
        </div>
      </section>

      {/* Prerequisites */}
      <section className="section bg-bg-elevated/30 relative">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <BackgroundGrid variant="dots" opacity={0.015} size={40} animate speed={4} />
        </div>

        <div className="container-base">
          <motion.header
            className="max-w-2xl mx-auto text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">Prerequisites</h2>
          </motion.header>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <BorderBeamCard className="h-full" duration={10} color="cyan">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center">
                    <Box className="w-5 h-5 text-accent-cyan" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Box (Recommended)</h3>
                </div>
                <ul className="space-y-3 text-fg-muted">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Box Engine 20+</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> No local Chromium needed</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Guaranteed cross-platform parity</li>
                </ul>
              </div>
            </BorderBeamCard>

            <BorderBeamCard className="h-full" duration={10} color="violet">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-violet/10 flex items-center justify-center">
                    <Terminal className="w-5 h-5 text-accent-violet" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Local Install</h3>
                </div>
                <ul className="space-y-3 text-fg-muted">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Node.js 20+</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Chromium with WebGL support</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> GPU drivers for hardware acceleration</li>
                </ul>
              </div>
            </BorderBeamCard>
          </motion.div>
        </div>
      </section>

      {/* Installation */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="max-w-2xl mx-auto text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">Installation</h2>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={installCode} language="bash" />
          </motion.div>
        </div>
      </section>

      {/* Quick Test */}
      <section className="section bg-bg-elevated/30 relative">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <BackgroundGrid variant="dots" opacity={0.015} size={40} animate speed={4} />
        </div>

        <div className="container-base">
          <motion.header
            className="max-w-2xl mx-auto text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">Verify Installation</h2>
            <p className="text-fg-muted mb-8 max-w-2xl mx-auto">
              Test that render-diff works with our demo page.
            </p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock
              code={`render-diff baseline https://demo.render-diff.dev/spinning-cube \\
  --selector "canvas" \\
  --out ./test-baseline \\
  --frames 10 \\
  --docker`}
              language="bash"
            />
            <div className="px-6 py-4 border-t border-border bg-bg-surface text-fg-muted text-sm">
              Should output: <code className="font-mono text-fg">Baseline saved to ./test-baseline</code>
            </div>
          </motion.div>
        </div>
      </section>

      {/* First Baseline */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="max-w-2xl mx-auto text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">Capture Your First Baseline</h2>
            <p className="text-fg-muted mb-8 max-w-2xl mx-auto">
              Point render-diff at your WebGL/Canvas application. It will capture deterministic frames and save a reference.
            </p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden mb-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={baselineCode} language="bash" />
          </motion.div>

          <motion.div
            className="max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <BorderBeamCard duration={12} color="gradient" className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-emerald/10 flex items-center justify-center">
                    <Layers className="w-5 h-5 text-accent-emerald" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">What gets created</h3>
                </div>
                <ul className="space-y-3 text-fg-muted">
                  <li className="flex items-center gap-2"><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">baselines/baseline.png</code> <span>— Median frame (reference image)</span></li>
                  <li className="flex items-center gap-2"><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">baselines/metrics.json</code> <span>— Frame timing (avg/min/max ms, all frame times)</span></li>
                  <li className="flex items-center gap-2"><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">baselines/baseline.json</code> <span>— Metadata for verification</span></li>
                </ul>
              </div>
            </BorderBeamCard>
          </motion.div>
        </div>
      </section>

      {/* Check for Regressions */}
      <section className="section bg-bg-elevated/30 relative">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <BackgroundGrid variant="dots" opacity={0.015} size={40} animate speed={4} />
        </div>

        <div className="container-base">
          <motion.header
            className="max-w-2xl mx-auto text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">Check for Regressions</h2>
            <p className="text-fg-muted mb-8 max-w-2xl mx-auto">
              Run against a preview deployment. render-diff compares pixel-by-pixel and measures frame time.
            </p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden mb-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={checkCode} language="bash" />
          </motion.div>

          <motion.div
            className="max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <BorderBeamCard duration={12} color="gradient" className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-accent-cyan" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Exit Codes</h3>
                </div>
                <ul className="space-y-3 text-fg-muted">
                  <li className="flex items-center gap-2"><code className="font-mono bg-bg-surface px-2 py-0.5 rounded text-emerald-400">0</code> <span>— No regression (diff ≤ threshold AND frame time ≤ max)</span></li>
                  <li className="flex items-center gap-2"><code className="font-mono bg-bg-surface px-2 py-0.5 rounded text-red-400">1</code> <span>— Regression detected</span></li>
                </ul>
              </div>
            </BorderBeamCard>
          </motion.div>
        </div>
      </section>

      {/* CI Integration */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="max-w-2xl mx-auto text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">CI/CD Integration</h2>
            <p className="text-fg-muted mb-8 max-w-2xl mx-auto">
              Add to your pipeline. Cache baselines per branch. Upload diff artifacts on failure.
            </p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={ciCode} language="yaml" />
          </motion.div>
        </div>
      </section>

      {/* Next Steps */}
      <section className="section bg-bg-elevated/30 relative">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <Aurora intensity={0.5} />
          <BackgroundGrid variant="lines" opacity={0.02} size={60} animate speed={4} />
        </div>

        <div className="container-base text-center">
          <motion.header
            className="max-w-2xl mx-auto mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">Next Steps</h2>
            <p className="text-fg-muted mb-8 max-w-2xl mx-auto">
              Explore the full documentation or jump into the live showcase.
            </p>
            <motion.div
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <Link href="/docs/cli-reference">
                <Button variant="primary" size="lg">CLI Reference</Button>
              </Link>
              <Link href="/showcase">
                <Button variant="ghost" size="lg" className="border-border text-fg hover:bg-bg-surface hover:text-accent-cyan">Live Showcase</Button>
              </Link>
              <Link href="/docs/webgl">
                <Button variant="ghost" size="lg" className="border-border text-fg hover:bg-bg-surface hover:text-accent-cyan">WebGL Specifics</Button>
              </Link>
            </motion.div>
          </motion.header>
        </div>
      </section>
    </div>
  );
}