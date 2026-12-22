<div align="center">

# 🎯 render-diff

**Deterministic visual regression & frame-timing testing for WebGL, Three.js, PixiJS, and HTML5 Canvas.**

[![CI](https://github.com/nirukun/Render-diff/actions/workflows/ci.yml/badge.svg)](https://github.com/nirukun/Render-diff/actions/workflows/ci.yml)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Playwright](https://img.shields.io/badge/Playwright-Chromium_WebGL-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/)
[![Docker](https://img.shields.io/badge/Docker-SwiftShader_Parity-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

*Catch broken shaders, flipped projection matrices, and 3× frame-time regressions before they ship.*

</div>

---

## 🧩 The Problem

Standard frontend test suites (Vitest, Jest, Playwright DOM assertions) only verify HTML elements, text, and network responses. They **cannot** catch:

- 🖤 **Silent shader bugs** — a fragment shader typo renders a `<canvas>` solid black while returning HTTP 200 and zero JS errors.
- 📐 **Matrix / UV errors** — broken projection matrices, flipped textures, or clipped geometry.
- 🐢 **Frame-time regressions** — an accidental loop or overdraw that makes rendering 3× slower.
- 🖥️ **GPU / driver drift** — renders passing locally on one GPU and failing in CI.

## ⚡ The Solution

`render-diff` is a monorepo containing:

| Package | Description |
| :--- | :--- |
| **`packages/cli`** (`@render-diff/cli`) | Headless Chromium (`--use-gl=angle`, SwiftShader fallback) CLI that injects deterministic `requestAnimationFrame` timestamps, captures `<canvas>` frames, runs `pixelmatch` diffs, measures frame times, and exits non-zero on regression. |
| **`packages/site`** (`@render-diff/site`) | Next.js 14 marketing, documentation, and interactive WebGL shader-regression showcase site. |

---

## 🧪 Working Example: Catching a Broken Fragment Shader

Suppose a PR introduces a bug in a WebGL fragment shader:

```glsl
// ✅ Baseline (main branch)
gl_FragColor = vColor;

// ❌ Regression (PR branch) — renders the 3D cube solid black with 0 console errors
gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
```

### 1. Capture the Baseline (`main` branch)

```bash
node packages/cli/dist/index.js baseline http://127.0.0.1:34570/healthy.html \
  --selector "#webgl-canvas" \
  --frames 10 \
  --viewport "800,600" \
  --out ./baselines
```

```text
✓ Baseline captured successfully

URL: http://127.0.0.1:34570/healthy.html
Viewport: 800x600
Saved to: ./baselines/baseline.png

Capture Metrics:
  Frames: 10
  Average: 17.53ms
  Min: 9.05ms
  Max: 83.78ms
```

### 2. Verify an Unchanged Build (`PASS`, Exit `0`)

```bash
node packages/cli/dist/index.js check http://127.0.0.1:34570/healthy.html \
  --selector "#webgl-canvas" \
  --frames 10 \
  --viewport "800,600" \
  --baseline ./baselines \
  --diff-out ./diffs-pass \
  --threshold 0.5 \
  --max-frame-ms 50
```

```text
✓ No regression detected

Pixel Diff:
  Status: PASS
  Mismatch: 0.3777%

Frame Time:
  Status: PASS
  Current avg: 16.13ms
  Baseline avg: 17.53ms
  Delta: -1.40ms (-7.99%)
  Max allowed: 50ms
```

### 3. Catch the Broken Shader PR (`FAIL`, Exit `1`)

```bash
node packages/cli/dist/index.js check http://127.0.0.1:34570/broken.html \
  --selector "#webgl-canvas" \
  --frames 10 \
  --viewport "800,600" \
  --baseline ./baselines \
  --diff-out ./diffs-fail \
  --threshold 0.5 \
  --max-frame-ms 50
```

```text
✗ Regression detected

Pixel Diff:
  Status: FAIL
  Mismatch: 17.7246%
  Diff image: ./diffs-fail/diff.png

Frame Time:
  Status: PASS
  Current avg: 16.37ms
  Baseline avg: 17.53ms
  Delta: -1.16ms (-6.62%)
  Max allowed: 50ms
```

`render-diff` flags the `17.7246%` pixel mismatch (above `--threshold 0.5`), highlights the broken cube pixels in red in `diff.png`, and exits with code `1` to block the PR in CI.

> 💡 **WebGL Tip:** When capturing via `canvas.toDataURL()`, initialize your WebGL context with `{ preserveDrawingBuffer: true }` so the drawing buffer isn't cleared between frames.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** `>= 20.0.0`
- **pnpm** `9.x`
- **Docker** *(optional, for `--docker` SwiftShader parity)*

### Install & Build

```bash
git clone https://github.com/nirukun/Render-diff.git
cd Render-diff

pnpm install
pnpm build
```

### Install Playwright Chromium (for local CLI runs & integration tests)

```bash
pnpm --filter @render-diff/cli exec playwright install chromium
```

### Run the Website Locally

```bash
pnpm --filter @render-diff/site dev
# Open http://localhost:3000
```

---

## 🛠️ CLI Reference

### `render-diff baseline <url>`

| Flag | Default | Description |
| :--- | :--- | :--- |
| `-s, --selector <css>` | `"canvas"` | CSS selector for the target `<canvas>` |
| `-f, --frames <n>` | `60` | Number of frames to capture and average |
| `-w, --wait-for <event>` | `"webgl-ready"` | Wait condition: `"webgl-ready"`, `"load"`, `"idle"`, or JS expression |
| `-t, --inject-timestamp <ms>` | `0` | Fixed `performance.now()` start timestamp for deterministic RAF |
| `-v, --viewport <W,H>` | `"1920,1080"` | Viewport size (`"W,H"` or `"device"`) |
| `-o, --out <dir>` | `"./baselines"` | Output directory (`baseline.png`, `metrics.json`, `baseline.json`) |
| `--docker` | `false` | Run inside the bundled Docker image |
| `--json` | `false` | Print machine-readable JSON report to stdout |

### `render-diff check <url>`

| Flag | Default | Description |
| :--- | :--- | :--- |
| `-s, --selector <css>` | `"canvas"` | CSS selector for the target `<canvas>` |
| `-b, --baseline <dir>` | *(required)* | Directory containing baseline artifacts |
| `-t, --threshold <pct>` | `0.5` | Maximum allowed pixel mismatch `%` (`0`–`100`) |
| `-m, --max-frame-ms <ms>` | `20` | Maximum allowed average frame time (ms) |
| `-f, --frames <n>` | `60` | Number of frames to capture |
| `-d, --diff-out <dir>` | `"./diffs"` | Directory for `diff.png`, `current.png`, and `baseline.png` |
| `--docker` | `false` | Run inside the bundled Docker image |
| `--json` | `false` | Print machine-readable JSON report to stdout |

---

## 🐳 Docker Usage

```bash
# Build the CLI image
pnpm --filter @render-diff/cli docker:build

# Run baseline or check inside Docker
render-diff check https://your-preview-url.com \
  --baseline ./baselines \
  --threshold 0.5 \
  --max-frame-ms 20 \
  --docker
```

---

## 🧪 Testing & Verification

```bash
# Build both packages
pnpm build

# Lint both packages
pnpm lint

# Run CLI unit tests (32 tests)
pnpm --filter @render-diff/cli test

# Run CLI WebGL integration tests (requires Playwright Chromium)
pnpm --filter @render-diff/cli test:integration

# Type-check the website
pnpm --filter @render-diff/site type-check
```

---

## 📁 Repository Structure

```text
Render-diff/
├── packages/
│   ├── cli/                    # @render-diff/cli (TypeScript + Playwright + pixelmatch)
│   │   ├── src/
│   │   │   ├── commands/       # baseline & check commands
│   │   │   ├── capture/        # Chromium, canvas, deterministic RAF, metrics
│   │   │   ├── diff/           # pixelmatch & threshold evaluation
│   │   │   ├── docker/         # Docker build & container execution helpers
│   │   │   └── report/         # Terminal & JSON formatters
│   │   ├── test/
│   │   │   ├── unit/           # Args, diff, metrics, threshold unit tests
│   │   │   ├── integration/    # Live WebGL canvas capture tests
│   │   │   └── fixtures/       # Spinning WebGL cube test fixture
│   │   └── Dockerfile
│   └── site/                   # @render-diff/site (Next.js 14 + Tailwind + Framer Motion)
│       └── src/
│           ├── app/            # /, /features, /docs/*, /showcase
│           └── components/     # ReactBits UI components, sections, layout
├── .github/workflows/          # CI & site deployment workflows
├── turbo.json
├── pnpm-workspace.yaml
└── README.md
```

---

## 📄 License

[MIT](./LICENSE) © nirukun
