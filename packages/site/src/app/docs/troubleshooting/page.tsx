"use client";

import { motion } from "framer-motion";
import { CodeBlock } from "@/components/ui";
import { SpotlightCard, BorderBeamCard } from "@/components/ui/InteractiveCards";
import { BackgroundGrid, Aurora } from "@/components/ui/BackgroundGrid";
import Link from "next/link";
import { Button } from "@/components/ui";
import { Wrench, Terminal, Bug, ArrowRight, Shield, Zap, Box, Search } from "lucide-react";

const commonProblems = `# Common Problems & Solutions

## 1. "Canvas not found with selector"
\`\`\`bash
# Error: Canvas not found with selector: "canvas"
\`\`\`

**Causes:**
- Canvas created after page load
- Canvas inside shadow DOM
- Wrong selector

**Solutions:**
\`\`\`bash
# Wait for canvas creation
render-diff check https://app.com --wait-for "document.querySelector('canvas') !== null" --docker

# Use more specific selector
render-diff check https://app.com --selector "#webgl-canvas" --docker

# Target shadow DOM
render-diff check https://app.com --selector "my-app >>> canvas" --docker
\`\`\`

## 2. "Image dimensions mismatch"
\`\`\`bash
# Error: Image dimensions mismatch: baseline 1920x1080 vs current 1280x720
\`\`\`

**Causes:**
- Viewport changed between baseline and check
- Canvas resized dynamically
- Different device pixel ratio

**Solutions:**
\`\`\`bash
# Ensure same viewport
render-diff check https://app.com --viewport "1920,1080" --docker

# Lock canvas size in app
# canvas.width = 1920; canvas.height = 1080;
\`\`\`

## 3. High mismatch on identical renders
\`\`\`bash
# Mismatch: 2.5% on visually identical frames
\`\`\`

**Causes:**
- Anti-aliasing differences
- Non-deterministic shader noise
- Timestamp-based animations

**Solutions:**
\`\`\`bash
# Increase threshold
render-diff check https://app.com --threshold 2.0 --docker

# Use deterministic RAF (built-in)
render-diff check https://app.com --inject-timestamp 0 --docker

# Disable AA in pixelmatch (via code)
# pixelmatch(..., { includeAA: false })
\`\`\`

## 4. Frame time regression false positive
\`\`\`bash
# Frame Time: FAIL - Current: 22.5ms, Baseline: 16.2ms, Max: 20ms
\`\`\`

**Causes:**
- First run cold start
- Background processes
- Thermal throttling

**Solutions:**
\`\`\`bash
# Increase frame count for better average
render-diff check https://app.com --frames 120 --docker

# Warm-up run (discard first)
render-diff check https://app.com --frames 60 --docker  # warm-up
render-diff check https://app.com --frames 60 --docker  # measured

# Increase max-frame-ms budget
render-diff check https://app.com --max-frame-ms 25 --docker
\`\`\`

## 5. Box permission denied
\`\`\`bash
# Error: permission denied on volume mount
\`\`\`

**Solutions:**
\`\`\`bash
# Linux: run with current user
docker run --rm -v $(pwd):/work --user $(id -u):$(id -g) ghcr.io/render-diff/cli:latest ...

# Or fix directory permissions
sudo chown -R $(id -u):$(id -g) ./baselines ./diffs
\`\`\`

## 6. Box out of memory
\`\`\`bash
# Error: Container killed (OOM)
\`\`\`

**Solutions:**
\`\`\`bash
# Increase Box memory limit
# Box Desktop: Settings > Resources > Memory > 4GB+

# CI: use larger runner
# GitHub Actions: runs-on: ubuntu-latest-4-cores (14GB)
\`\`\`

## 7. WebGL not available in container
\`\`\`bash
# Error: WebGL context creation failed
\`\`\`

**Solutions:**
\`\`\`bash
# Ensure using official image (has SwiftShader)
docker pull ghcr.io/render-diff/cli:latest

# Custom build: install mesa + swiftshader
# RUN apt-get install -y libgl1-mesa-glx libglib2.0-0 ...
\`\`\`

## 8. Slow test execution
\`\`\`bash
# Takes >2 minutes per run
\`\`\`

**Solutions:**
\`\`\`bash
# Reduce frames
render-diff check https://app.com --frames 30 --docker

# Parallelize multiple URLs
# Run multiple render-diff containers simultaneously

# Pre-pull image in CI
docker pull ghcr.io/render-diff/cli:latest
\`\`\``;

const debugTips = `# Debugging Tips

## 1. Inspect captured images
\`\`\`bash
# View baseline/current/diff locally
open ./baselines/baseline.png
open ./diffs/current.png
open ./diffs/diff.png
\`\`\`

## 2. Run with verbose output
\`\`\`bash
# See what's happening
DEBUG=pw:api render-diff check https://app.com --baseline ./baselines --docker
\`\`\`

## 3. Interactive Box debugging
\`\`\`bash
# Shell into container
docker run --rm -it -v $(pwd):/work ghcr.io/render-diff/cli:latest sh

# Inside container:
cd /work
node dist/index.js check https://app.com --baseline /work/baselines --docker
\`\`\`

## 4. Capture single frame for inspection
\`\`\`bash
# Quick single-frame capture
render-diff baseline https://app.com --frames 1 --out ./debug --docker
\`\`\`

## 5. Check Playwright trace
\`\`\`bash
# Enable tracing (modify CLI code temporarily)
# In chromium.ts: await context.tracing.start({ screenshots: true, snapshots: true });
# After capture: await context.tracing.stop({ path: 'trace.zip' });
# Open at trace.playwright.dev
\`\`\`

## 6. Verify deterministic rendering
\`\`\`bash
# Run baseline twice, compare
render-diff baseline https://app.com --out ./b1 --frames 10 --docker
render-diff baseline https://app.com --out ./b2 --frames 10 --docker

# Should have ~0% mismatch
# Use pixelmatch CLI or Python to compare
\`\`\``;

const gettingHelp = `# Getting Help

## Check existing issues
- [GitHub Issues](https://github.com/render-diff/render-diff/issues)
- Search for similar errors

## Create minimal reproduction
1. Create minimal HTML file with the problem
2. Include exact render-diff command
3. Share Box/OS/Node versions

## Required info for bug reports
\`\`\`markdown
**Environment:**
- OS: [e.g., Ubuntu 22.04, macOS 14, Windows 11]
- Box: [version or "local"]
- Node: [version]
- render-diff: [version]

**Command:**
\`\`\`bash
render-diff check https://app.com --baseline ./baselines --docker
\`\`\`

**Error:**
\`\`\`
[paste full error output]
\`\`\`

**Expected vs Actual:**
- Expected: [what should happen]
- Actual: [what happens]

**Screenshots/Diff:**
[attach diff.png if relevant]
\`\`\`

## Community
- [GitHub Discussions](https://github.com/render-diff/render-diff/discussions)
- [Discord](https://discord.gg/renderdiff)
- [Twitter](https://twitter.com/renderdiff)`;

export default function TroubleshootingPage() {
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
              <li aria-current="page" className="text-fg">Troubleshooting</li>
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
              Troubleshooting
            </h1>
            <p className="text-lg lg:text-xl text-fg-muted max-w-3xl mx-auto">
              Solutions for common issues, debugging tips, and how to get help.
            </p>
          </motion.header>
        </div>
      </section>

      {/* Common Problems */}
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
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Common Problems</h2>
            <p className="text-lg text-fg-muted max-w-2xl">Quick fixes for frequent issues.</p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={commonProblems} language="markdown" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* Debugging Tips */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Debugging Tips</h2>
            <p className="text-lg text-fg-muted max-w-2xl">Techniques for diagnosing issues.</p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={debugTips} language="markdown" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* Getting Help */}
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
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Still Stuck?</h2>
            <p className="text-lg text-fg-muted mb-8 max-w-2xl mx-auto">
              Check existing issues, create a minimal reproduction, or reach out to the community.
            </p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden mb-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={gettingHelp} language="markdown" showLineNumbers={false} />
          </motion.div>

          <motion.div
            className="flex flex-wrap items-center justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Link href="https://github.com/render-diff/render-diff/issues" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" className="gap-2">
                <Search className="w-4 h-4" />
                GitHub Issues
              </Button>
            </Link>
            <Link href="https://github.com/render-diff/render-diff/discussions" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" className="gap-2">
                <Zap className="w-4 h-4" />
                Discussions
              </Button>
            </Link>
            <Link href="https://discord.gg/renderdiff" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" className="gap-2">
                <Shield className="w-4 h-4" />
                Discord
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}