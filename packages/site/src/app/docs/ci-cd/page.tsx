"use client";

import { motion } from "framer-motion";
import { CodeBlock } from "@/components/ui";
import { SpotlightCard, BorderBeamCard } from "@/components/ui/InteractiveCards";
import { BackgroundGrid, Aurora } from "@/components/ui/BackgroundGrid";
import Link from "next/link";
import { GitBranch, Terminal, Settings, Shield, Zap, Layers, ArrowRight } from "lucide-react";

const githubActions = `name: Visual Regression
on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main]

jobs:
  visual-regression:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'

      - name: Cache baseline
        uses: actions/cache@v4
        with:
          path: baselines
          key: baseline-\${{ github.ref }}-\${{ github.sha }}
          restore-keys: |
            baseline-\${{ github.ref }}-
            baseline-

      - name: Pull render-diff image
        run: docker pull ghcr.io/render-diff/cli:latest

      - name: Run render-diff check
        id: render-diff
        run: |
          docker run --rm -v \${{ github.workspace }}:/work \\
            ghcr.io/render-diff/cli:latest \\
            check https://preview-\${{ github.sha }}.vercel.app \\
            --baseline /work/baselines \\
            --threshold 0.5 \\
            --max-frame-ms 20 \\
            --json --docker \\
            > result.json
          echo "result=$(cat result.json)" >> $GITHUB_OUTPUT

      - name: Upload diff artifacts
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: render-diff-diffs
          path: diffs/
          retention-days: 7

      - name: Comment on PR
        if: github.event_name == 'pull_request'
        uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            const result = JSON.parse(fs.readFileSync('result.json', 'utf8'));
            const status = result.passed ? '✅ Passed' : '❌ Failed';
            const body = \`## render-diff Visual Regression \${status}
            - **URL:** \${result.url}
            - **Pixel Diff:** \${result.diff.mismatchPercent.toFixed(4)}% (threshold: \${result.diff.threshold || 0.5}%)
            - **Frame Time:** \${result.frameTime.currentAvgMs.toFixed(2)}ms (baseline: \${result.frameTime.baselineAvgMs.toFixed(2)}ms, max: \${result.frameTime.maxAllowedMs}ms)
            - **Status:** \${result.passed ? '✅ No regression' : '❌ Regression detected'}
            \`;
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: body
            });`;

const gitlabCI = `# .gitlab-ci.yml
stages:
  - visual-regression

visual_regression:
  stage: visual-regression
  image: docker:latest
  services:
    - docker:dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  before_script:
    - docker pull ghcr.io/render-diff/cli:latest
  script:
    - |
      docker run --rm -v $CI_PROJECT_DIR:/work ghcr.io/render-diff/cli:latest \\
        check $PREVIEW_URL \\
        --baseline /work/baselines \\
        --threshold 0.5 \\
        --max-frame-ms 20 \\
        --json --docker \\
        > result.json
  artifacts:
    when: on_failure
    paths:
      - diffs/
    expire_in: 1 week
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == "main"`;

const circleCI = `# .circleci/config.yml
version: 2.1
jobs:
  visual-regression:
    docker:
      - image: cimg/base:stable
    steps:
      - checkout
      - setup_remote_docker:
          version: 20.10.17
      - run:
          name: Pull render-diff image
          command: docker pull ghcr.io/render-diff/cli:latest
      - run:
          name: Run visual regression
          command: |
            docker run --rm -v $PWD:/work ghcr.io/render-diff/cli:latest \\
              check $PREVIEW_URL \\
              --baseline /work/baselines \\
              --threshold 0.5 \\
              --max-frame-ms 20 \\
              --json --docker \\
              > result.json
      - store_artifacts:
          path: diffs
          destination: render-diff-diffs
          when: on_fail
workflows:
  version: 2
  visual-regression:
    jobs:
      - visual-regression:
          filters:
            branches:
              only: [main, develop]`;

const azurePipelines = `# azure-pipelines.yml
trigger:
  - main
  - develop

pr:
  - main
  - develop

pool:
  vmImage: 'ubuntu-latest'

steps:
- task: Box@2
  displayName: 'Pull render-diff image'
  inputs:
    containerRegistry: 'ghcr'
    command: 'pull'
    arguments: 'ghcr.io/render-diff/cli:latest

- script: |
    docker run --rm -v $(Build.SourcesDirectory):/work ghcr.io/render-diff/cli:latest \\
      check $(PREVIEW_URL) \\
      --baseline /work/baselines \\
      --threshold 0.5 \\
      --max-frame-ms 20 \\
      --json --docker \\
      > result.json
  displayName: 'Run visual regression'
  env:
    PREVIEW_URL: 'https://preview-$(Build.SourceVersion).vercel.app'

- task: PublishBuildArtifacts@1
  displayName: 'Upload diff artifacts'
  condition: failed()
  inputs:
    pathToPublish: 'diffs'
    artifactName: 'render-diff-diffs'`;

const baselineStrategy = `# Baseline Management Strategy

## Per-Branch Baselines (Recommended)
- Cache baseline per branch + commit
- Update baseline on main branch merges
- PRs compare against their branch baseline

## Per-Environment Baselines
- Separate baselines for staging/production
- Use environment-specific thresholds
- Track regressions per environment

## Baseline Updates
\`\`\`bash
# Update baseline on main (run manually or via scheduled workflow)
render-diff baseline https://app.com \\
  --selector "canvas" \\
  --out ./baselines \\
  --docker

# Commit and push updated baseline
git add baselines/
git commit -m "chore: update visual baseline"
git push
\`\`\`

## Cache Keys
- \`baseline-{branch}-{sha}\` — exact match
- \`baseline-{branch}-\` — branch fallback
- \`baseline-\` — global fallback`;

export default function CiCdPage() {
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
              <li aria-current="page" className="text-fg">CI/CD Integration</li>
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
              CI/CD Integration
            </h1>
            <p className="text-lg lg:text-xl text-fg-muted max-w-3xl mx-auto">
              Integrate render-diff into your CI pipeline. Supports GitHub Actions, GitLab CI, CircleCI, Azure Pipelines, and more.
            </p>
          </motion.header>
        </div>
      </section>

      {/* GitHub Actions */}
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
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">GitHub Actions</h2>
            <p className="text-lg text-fg-muted max-w-2xl">Full workflow with PR comments and artifact upload.</p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={githubActions} language="yaml" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* GitLab CI */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">GitLab CI</h2>
            <p className="text-lg text-fg-muted max-w-2xl">Box-in-Box setup for GitLab runners.</p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={gitlabCI} language="yaml" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* CircleCI */}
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
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">CircleCI</h2>
            <p className="text-lg text-fg-muted max-w-2xl">CircleCI 2.1 config with remote Box.</p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={circleCI} language="yaml" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* Azure Pipelines */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Azure Pipelines</h2>
            <p className="text-lg text-fg-muted max-w-2xl">YAML pipeline with Box task.</p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={azurePipelines} language="yaml" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* Baseline Strategy */}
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
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Baseline Strategy</h2>
            <p className="text-lg text-fg-muted max-w-2xl">Managing baselines across branches and environments.</p>
          </motion.header>

          <motion.div
            className="rounded-xl border border-border bg-bg-elevated overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <CodeBlock code={baselineStrategy} language="markdown" showLineNumbers={false} />
          </motion.div>
        </div>
      </section>

      {/* Best Practices */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Best Practices</h2>
            <p className="text-lg text-fg-muted">Tips for reliable visual regression in CI.</p>
          </motion.header>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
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
                  <h3 className="font-display font-semibold text-lg">Cache Baselines</h3>
                </div>
                <p className="text-fg-muted">
                  Use GitHub Actions cache or equivalent. Key by branch + commit for exact matches, fallback to branch.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard variant="violet" intensity={1} className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-violet/10 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-accent-violet" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Upload Diff Artifacts</h3>
                </div>
                <p className="text-fg-muted">
                  Always upload diffs/ on failure. Makes debugging PR failures trivial — just download and open diff.png.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard variant="emerald" intensity={1} className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-emerald/10 flex items-center justify-center">
                    <GitBranch className="w-5 h-5 text-accent-emerald" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">PR Comments</h3>
                </div>
                <p className="text-fg-muted">
                  Post results as PR comments. Team sees pass/fail without leaving GitHub. Include mismatch % and frame time.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard variant="default" intensity={1} className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center">
                    <Settings className="w-5 h-5 text-accent-cyan" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Separate Thresholds</h3>
                </div>
                <p className="text-fg-muted">
                  Use stricter thresholds (0.1%) for critical pages (checkout, auth). Looser (1%) for marketing pages.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard variant="violet" intensity={1} className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-violet/10 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-accent-violet" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Frame Time Budgets</h3>
                </div>
                <p className="text-fg-muted">
                  Set --max-frame-ms based on your 60fps budget (16.67ms). 20ms = ~50fps minimum. Alert on regression.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard variant="emerald" intensity={1} className="h-full">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-emerald/10 flex items-center justify-center">
                    <Terminal className="w-5 h-5 text-accent-emerald" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">Handle Flakiness</h3>
                </div>
                <p className="text-fg-muted">
                  If occasional false positives: increase --frames to 120, use --wait-for "idle", ensure deterministic app state.
                </p>
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </section>
    </div>
  );
}