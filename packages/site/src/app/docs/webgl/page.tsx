"use client";

import { motion } from "framer-motion";
import { CodeBlock } from "@/components/ui";
import { SpotlightCard, BorderBeamCard } from "@/components/ui/InteractiveCards";
import { BackgroundGrid, Aurora } from "@/components/ui/BackgroundGrid";
import Link from "next/link";
import { Layers, Zap, Code2, Shield, Wrench, Terminal, ArrowRight } from "lucide-react";

const deterministicRaf = `// Injected by render-diff before navigation
// Overrides performance.now() and requestAnimationFrame for deterministic capture

const fixedTime = 0;           // --inject-timestamp value
const frameStep = 16.6666667;  // ~60fps
let frameCounter = 0;

const originalNow = performance.now.bind(performance);
performance.now = () => fixedTime + frameCounter * frameStep;

const originalRAF = window.requestAnimationFrame.bind(window);
window.requestAnimationFrame = (callback) => {
  return originalRAF((time) => {
    frameCounter++;
    callback(fixedTime + frameCounter * frameStep);
  });
};

// Control API exposed to page
window.__RENDER_DIFF_RAF__ = {
  step: () => { frameCounter++; },
  stepFrames: (count) => { for (let i = 0; i < count; i++) frameCounter++; },
  getFrameCount: () => frameCounter,
  getTimestamp: () => fixedTime + frameCounter * frameStep,
  reset: () => { frameCounter = 0; },
  flush: () => { /* process pending callbacks */ },
};`;

const webglReadyWait = `// Wait for WebGL context to be ready
// render-diff uses this internally with --wait-for "webgl-ready"

await page.waitForFunction(() => {
  const canvas = document.querySelector("canvas");
  if (!canvas) return false;
  const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
  return gl !== null && typeof gl.getParameter === "function";
}, { timeout: 30000 });

// Custom wait for app-specific ready signal
await page.waitForFunction(() => window.__MY_APP_READY__ === true, { timeout: 30000 });

// Wait for specific shader compilation
await page.waitForFunction(() => {
  const canvas = document.querySelector("canvas");
  const gl = canvas?.getContext("webgl2");
  if (!gl) return false;
  return window.__SHADER_PROGRAM_LINKED__ === true;
}, { timeout: 30000 });`;

const shaderUniformInjection = `// Inject custom uniforms for testing
// Use page.addInitScript or evaluate after navigation

await page.addInitScript(() => {
  // Override shader uniform values
  const originalUniform1f = WebGLRenderingContext.prototype.uniform1f;
  WebGLRenderingContext.prototype.uniform1f = function(location, value) {
    if (this.getUniformLocation(this.currentProgram, "uTestValue") === location) {
      value = 1.0; // Test value
    }
    return originalUniform1f.call(this, location, value);
  };
});

// Or inject via page.evaluate after WebGL context exists
await page.evaluate(() => {
  const canvas = document.querySelector("canvas");
  const gl = canvas.getContext("webgl2");
  const program = gl.getParameter(gl.CURRENT_PROGRAM);

  const loc = gl.getUniformLocation(program, "uTime");
  if (loc) gl.uniform1f(loc, 0.0); // Freeze time for deterministic render
});`;

const commonIssues = `# Common WebGL Issues & Solutions

## 1. Non-deterministic rendering
**Symptoms:** Diff mismatch % varies between runs
**Causes:**
- Unseeded random noise in shaders
- Date/time-based animations
- GPU driver differences

**Solutions:**
\`\`\`bash
# Use deterministic RAF (built-in)
render-diff check https://app.com --inject-timestamp 0 --docker

# Seed random in shaders
# uniform float uSeed; float rand = fract(sin(uSeed) * 43758.5453);
\`\`\`

## 2. Canvas not found
**Symptoms:** "Canvas not found with selector"
**Causes:**
- Canvas created dynamically after load
- Canvas inside shadow DOM
- Wrong selector

**Solutions:**
\`\`\`bash
# Wait for canvas creation
render-diff check https://app.com --wait-for "document.querySelector('canvas') !== null" --docker

# Target shadow DOM canvas
render-diff check https://app.com --selector "my-component >>> canvas" --docker
\`\`\`

## 3. Frame time variance
**Symptoms:** Frame time fluctuates >5ms between runs
**Causes:**
- Background tabs throttled
- GPU vsync enabled
- Thermal throttling

**Solutions:**
\`\`\`bash
# Increase frame count for averaging
render-diff check https://app.com --frames 120 --docker

# Ensure headless flags (baked into Box)
# --disable-gpu-vsync --disable-background-timer-throttling
\`\`\`

## 4. Anti-aliasing differences
**Symptoms:** 1-2% mismatch on edges
**Causes:**
- MSAA sample count differences
- Browser AA implementations

**Solutions:**
\`\`\`bash
# pixelmatch includes AA by default
# Adjust threshold or disable AA
render-diff check https://app.com --threshold 1.0 --docker

# In code: pixelmatch(img1, img2, diff, w, h, { includeAA: false })
\`\`\`

## 5. WebGL context lost
**Symptoms:** Black canvas, WebGL errors
**Causes:**
- GPU memory pressure
- Driver crashes
- Context loss not handled

**Solutions:**
\`\`\`bash
# Reduce frames, add delay
render-diff check https://app.com --frames 30 --wait-for "idle" --docker

# In app: listen for webglcontextlost, recreate context
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  setTimeout(() => recreateContext(), 100);
});
\`\`\``;

export default function WebglPage() {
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
              <li aria-current="page" className="text-fg">WebGL Specifics</li>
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
              WebGL Specifics
            </h1>
            <p className="text-lg lg:text-xl text-fg-muted max-w-3xl mx-auto">
              Handling WebGL contexts, shader uniforms, deterministic rendering, and common pitfalls.
            </p>
          </motion.header>
        </div>
      </section>

      {/* Deterministic RAF */}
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
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Deterministic RAF</h2>
            <p className="text-lg text-fg-muted max-w-2xl">How render-diff controls requestAnimationFrame for reproducible captures.</p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden mb-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={deterministicRaf} language="javascript" showLineNumbers={false} />
          </motion.div>

          <motion.div
            className="rounded-xl border border-border bg-bg-surface"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <div className="px-6 py-4 border-b border-border bg-bg-surface font-mono text-sm text-fg-muted">Key Points</div>
            <div className="p-6">
              <ul className="space-y-3 text-fg-muted">
                <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-cyan" /><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">performance.now()</code> <span>returns fixed timestamp + frame step</span></li>
                <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-cyan" /><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">requestAnimationFrame</code> <span>callbacks receive controlled timestamps</span></li>
                <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-cyan" /><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">frameCounter</code> <span>increments per frame (16.67ms steps)</span></li>
                <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-cyan" />Exposed API: <code className="font-mono bg-bg-surface px-2 py-0.5 rounded">window.__RENDER_DIFF_RAF__</code> <span>for manual control</span></li>
                <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-cyan" />Works with Three.js, PixiJS, Babylon.js, raw WebGL</li>
              </ul>
            </div>
          </motion.div>
        </div>
      </section>

      {/* WebGL Ready Wait */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Wait Conditions</h2>
            <p className="text-lg text-fg-muted max-w-2xl">Ensuring WebGL context is ready before capture.</p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={webglReadyWait} language="javascript" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* Shader Uniform Injection */}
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
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Shader Uniform Injection</h2>
            <p className="text-lg text-fg-muted max-w-2xl">Injecting test values into shaders for targeted testing.</p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={shaderUniformInjection} language="javascript" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* Framework Integration */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Framework Integration</h2>
            <p className="text-lg text-fg-muted max-w-2xl">Tips for Three.js, PixiJS, Babylon.js, and raw WebGL.</p>
          </motion.header>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <SpotlightCard variant="default" intensity={1} className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center">
                    <Layers className="w-5 h-5 text-accent-cyan" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Three.js</h3>
                </div>
                <ul className="space-y-3 text-fg-muted text-sm">
                  <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-cyan" /><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">renderer.setAnimationLoop(null)</code> <span>to disable auto-render</span></li>
                  <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-cyan" /><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">renderer.render(scene, camera)</code> <span>in RAF callback</span></li>
                  <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-cyan" /><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">renderer.autoClear = false</code> <span>if needed</span></li>
                </ul>
              </div>
            </SpotlightCard>

            <SpotlightCard variant="violet" intensity={1} className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-violet/10 flex items-center justify-center">
                    <Layers className="w-5 h-5 text-accent-violet" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">PixiJS</h3>
                </div>
                <ul className="space-y-3 text-fg-muted text-sm">
                  <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-violet" /><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">app.ticker.stop()</code> <span>to disable auto-render</span></li>
                  <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-violet" /><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">app.render()</code> <span>in RAF callback</span></li>
                  <li className="flex items_center gap-2"><Code2 className="w-4 h-4 text-accent-violet" /><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">app.renderer.autoDensity = true</code></li>
                </ul>
              </div>
            </SpotlightCard>

            <SpotlightCard variant="emerald" intensity={1} className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-emerald/10 flex items-center justify-center">
                    <Layers className="w-5 h-5 text-accent-emerald" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Babylon.js</h3>
                </div>
                <ul className="space-y-3 text-fg-muted text-sm">
                  <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-emerald" /><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">engine.stopRenderLoop()</code></li>
                  <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-emerald" /><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">scene.render()</code> <span>in RAF callback</span></li>
                  <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-emerald" /><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">engine.deterministicLockstep = true</code></li>
                </ul>
              </div>
            </SpotlightCard>

            <SpotlightCard variant="default" intensity={1} className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center">
                    <Code2 className="w-5 h-5 text-accent-cyan" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Raw WebGL</h3>
                </div>
                <ul className="space-y-3 text-fg-muted text-sm">
                  <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-cyan" />Full control — render-diff works out of the box</li>
                  <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-cyan" /><code className="font-mono bg-bg-surface px-2 py-0.5 rounded">gl.clear()</code> <span>and</span> <code className="font-mono bg-bg-surface px-2 py-0.5 rounded">gl.drawArrays()</code> <span>in RAF</span></li>
                  <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-accent-cyan" />No framework interference with deterministic RAF</li>
                </ul>
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </section>

      {/* Common Issues */}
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
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Common Issues &amp; Solutions</h2>
            <p className="text-lg text-fg-muted max-w-2xl">Troubleshooting WebGL-specific problems.</p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={commonIssues} language="markdown" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>
    </div>
  );
}