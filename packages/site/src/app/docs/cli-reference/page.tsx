"use client";

import { motion } from "framer-motion";
import { CodeBlock } from "@/components/ui";
import { SpotlightCard, BorderBeamCard } from "@/components/ui/InteractiveCards";
import { BackgroundGrid, Aurora } from "@/components/ui/BackgroundGrid";
import { Terminal, Zap, Settings, Code2, Layers, Layers as LayersIcon } from "lucide-react";
import Link from "next/link";

const baselineHelp = `render-diff baseline <url> [options]

Capture baseline frames and metrics for a WebGL/Canvas page.

Arguments:
  <url>                    URL to capture

Options:
  -s, --selector <css>     CSS selector for target canvas (default: "canvas")
  -f, --frames <n>         Number of frames to capture (default: 60)
  -w, --wait-for <event>   Wait condition: "webgl-ready" | "load" | "idle" | JS expression (default: "webgl-ready")
  -t, --inject-timestamp <ms> Fixed performance.now() value for determinism (default: 0)
  -v, --viewport <W,H>     Viewport size as WIDTH,HEIGHT (default: "1920,1080")
  -o, --out <dir>          Output directory for baseline (default: "./baselines")
      --docker             Run inside Box container for parity
      --headless           Run headless (default: true)
      --json               Output JSON report to stdout

Examples:
  # Basic baseline
  render-diff baseline https://app.com --selector "#webgl-canvas" --out ./baselines --docker

  # Custom viewport and frames
  render-diff baseline https://app.com --viewport "1280,720" --frames 120 --wait-for "load" --docker`;

const checkHelp = `render-diff check <url> [options]

Verify current render against baseline.

Arguments:
  <url>                    URL to verify

Options:
  -s, --selector <css>     CSS selector for target canvas (default: "canvas")
  -b, --baseline <dir>     Baseline directory (required)
  -t, --threshold <pct>    Pixel mismatch threshold (0-100) (default: 0.5)
  -m, --max-frame-ms <ms>  Maximum average frame time (ms) (default: 20)
  -f, --frames <n>         Number of frames to capture (default: 60)
  -w, --wait-for <event>   Wait condition (default: "webgl-ready")
      --inject-timestamp <ms> Fixed performance.now() value (default: 0)
  -v, --viewport <W,H>     Viewport size as WIDTH,HEIGHT (default: "1920,1080")
      --json               Output JSON report to stdout
  -d, --diff-out <dir>     Output directory for diff images (default: "./diffs")
      --docker             Run inside Box container for parity
      --headless           Run headless (default: true)

Exit Codes:
  0  No regression (diff ≤ threshold AND frame time ≤ max-frame-ms)
  1  Regression detected

Examples:
  # CI check
  render-diff check https://preview.com --baseline ./baselines --threshold 0.5 --max-frame-ms 20 --json --docker`;

const envVars = `# render-diff environment variables

# Force Box usage (alternative to --docker flag)
RENDER_DIFF_DOCKER=true

# Default Box image
RENDER_DIFF_IMAGE=ghcr.io/render-diff/cli:latest

# Default work directory for Box
RENDER_DIFF_WORK_DIR=/work

# Playwright browser path (for local runs)
PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

# Disable telemetry (if any)
RENDER_DIFF_TELEMETRY=false`;

const configFile = `# render-diff.config.js (optional)
# Place at project root for default options

module.exports = {
  // Default selector for canvas
  selector: "canvas",

  // Default frames to capture
  frames: 60,

  // Default wait condition
  waitFor: "webgl-ready",

  // Default viewport
  viewport: { width: 1920, height: 1080 },

  // Default thresholds
  threshold: 0.5,        // pixel mismatch %
  maxFrameMs: 20,        // max avg frame time

  // Output directories
  baselineDir: "./baselines",
  diffDir: "./diffs",

  // Box settings
  docker: {
    enabled: true,
    image: "ghcr.io/render-diff/cli:latest",
  },

  // Custom wait conditions (JS expressions)
  waitConditions: {
    "my-custom": "window.__MY_APP_READY__ === true",
  },
};`;

export default function CliReferencePage() {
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
              <li aria-current="page" className="text-fg">CLI Reference</li>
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
              CLI Reference
            </h1>
            <p className="text-lg lg:text-xl text-fg-muted max-w-3xl mx-auto">
              Complete command-line flags, options, and configuration examples.
            </p>
          </motion.header>
        </div>
      </section>

      {/* Baseline Command */}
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
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">baseline command</h2>
            <p className="text-lg text-fg-muted max-w-2xl">
              Capture deterministic baseline frames and metrics from a WebGL/Canvas page.
              Saves baseline.png, metrics.json, and baseline.json to the output directory.
            </p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={baselineHelp} language="bash" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* Check Command */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">check command</h2>
            <p className="text-lg text-fg-muted max-w-2xl">
              Verify a URL against a captured baseline. Exits 0 on pass, 1 on regression.
              Outputs diff images and JSON report.
            </p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={checkHelp} language="bash" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* Environment Variables */}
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
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Environment Variables</h2>
            <p className="text-lg text-fg-muted max-w-2xl">Configure render-diff without CLI flags.</p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={envVars} language="bash" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* Config File */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Config File (Optional)</h2>
            <p className="text-lg text-fg-muted max-w-2xl">
              Create a <code className="font-mono bg-bg-surface px-2 py-0.5 rounded">render-diff.config.js</code> at project root for default options.
              CLI flags always take precedence over config file.
            </p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={configFile} language="javascript" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* Common Patterns */}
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
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Common Patterns</h2>
            <p className="text-lg text-fg-muted">Real-world usage examples.</p>
          </motion.header>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <SpotlightCard variant="default" intensity={1} className="h-full flex flex-col">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center">
                    <LayersIcon className="w-5 h-5 text-accent-cyan" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Multi-viewport Testing</h3>
                </div>
                <CodeBlock
                  code={`# Test multiple viewports
for viewport in "1920,1080" "1366,768" "375,667"; do
  render-diff check https://app.com \\
    --baseline ./baselines-\$viewport \\
    --viewport \$viewport \\
    --docker
done`}
                  language="bash"
                  showLineNumbers={false}
                  className="mt-4"
                />
              </div>
            </SpotlightCard>

            <SpotlightCard variant="violet" intensity={1} className="h-full flex flex-col">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-violet/10 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-accent-violet" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Conditional Thresholds</h3>
                </div>
                <CodeBlock
                  code={`# Stricter threshold for critical pages
if [[ "$PAGE" == "checkout" ]]; then
  THRESHOLD=0.1
  MAX_FRAME=15
else
  THRESHOLD=0.5
  MAX_FRAME=20
fi

render-diff check $URL \\
  --baseline ./baselines \\
  --threshold $THRESHOLD \\
  --max-frame-ms $MAX_FRAME \\
  --docker`}
                  language="bash"
                  showLineNumbers={false}
                  className="mt-4"
                />
              </div>
            </SpotlightCard>

            <SpotlightCard variant="emerald" intensity={1} className="h-full flex flex-col">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-emerald/10 flex items-center justify-center">
                    <Terminal className="w-5 h-5 text-accent-emerald" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Parallel Baseline Capture</h3>
                </div>
                <CodeBlock
                  code={`# Capture baselines in parallel
urls=(
  "https://app.com/page1"
  "https://app.com/page2"
  "https://app.com/page3"
)

for url in "\${urls[@]}"; do
  name=$(basename $url)
  render-diff baseline $url \\
    --out ./baselines/$name \\
    --docker &
done
wait`}
                  language="bash"
                  showLineNumbers={false}
                  className="mt-4"
                />
              </div>
            </SpotlightCard>

            <SpotlightCard variant="default" intensity={1} className="h-full flex flex-col">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center">
                    <Code2 className="w-5 h-5 text-accent-cyan" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Custom Wait Condition</h3>
                </div>
                <CodeBlock
                  code={`# Wait for custom app signal
render-diff baseline https://app.com \\
  --wait-for "window.__RENDER_READY__ === true" \\
  --docker

# Or wait for specific element
render-diff baseline https://app.com \\
  --wait-for "document.querySelector('#canvas').width > 0" \\
  --docker`}
                  language="bash"
                  showLineNumbers={false}
                  className="mt-4"
                />
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </section>
    </div>
  );
}