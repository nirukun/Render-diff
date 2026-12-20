"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui";
import { CodeBlock } from "@/components/ui";
import { SpotlightCard } from "@/components/ui/InteractiveCards";
import { BackgroundGrid, Aurora } from "@/components/ui/BackgroundGrid";
import { BookOpen, Terminal, Box, GitBranch, Layers, Wrench, ArrowRight } from "lucide-react";

const docs = [
  {
    title: "Getting Started",
    href: "/docs/getting-started",
    description: "Install render-diff and run your first baseline capture in 5 minutes.",
    icon: BookOpen,
  },
  {
    title: "CLI Reference",
    href: "/docs/cli-reference",
    description: "Complete command-line flags, options, and configuration examples.",
    icon: Terminal,
  },
  {
    title: "Box Usage",
    href: "/docs/docker",
    description: "Run in containers for deterministic results across environments.",
    icon: Box,
  },
  {
    title: "CI/CD Integration",
    href: "/docs/ci-cd",
    description: "GitHub Actions, GitLab CI, CircleCI, and generic CI setup.",
    icon: GitBranch,
  },
  {
    title: "WebGL Specifics",
    href: "/docs/webgl",
    description: "Handling WebGL contexts, shader uniforms, and deterministic rendering.",
    icon: Layers,
  },
  {
    title: "Troubleshooting",
    href: "/docs/troubleshooting",
    description: "Common issues, false positives, and performance tuning.",
    icon: Wrench,
  },
];

export default function DocsPage() {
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
              <li aria-current="page" className="text-fg">Documentation</li>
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
              Documentation
            </h1>
            <p className="text-lg lg:text-xl text-fg-muted max-w-3xl mx-auto">
              Complete guides for installing, configuring, and integrating render-diff into your workflow.
            </p>
          </motion.header>
        </div>
      </section>

      {/* Quick Start */}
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
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-6">
              Quick Start
            </h2>
            <p className="text-lg text-fg-muted max-w-2xl mx-auto">
              Three steps to visual regression testing. Choose local install or Box for guaranteed parity.
            </p>
          </motion.header>

          <motion.div
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <SpotlightCard variant="default" intensity={1} className="h-full flex flex-col">
              <div className="flex-1 flex flex-col p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center">
                    <Terminal className="w-5 h-5 text-accent-cyan" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">1. Install</h3>
                </div>
                <CodeBlock
                  code={`# Option 1: Box (recommended - guaranteed parity)
docker pull ghcr.io/render-diff/cli:latest
alias render-diff='docker run --rm -v $(pwd):/work ghcr.io/render-diff/cli'

# Option 2: npm global (requires Chromium + WebGL)
npm install -g @render-diff/cli`}
                  language="bash"
                  showLineNumbers={false}
                  className="mt-auto"
                />
              </div>
            </SpotlightCard>

            <SpotlightCard variant="violet" intensity={1} className="h-full flex flex-col">
              <div className="flex-1 flex flex-col p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-violet/10 flex items-center justify-center">
                    <Layers className="w-5 h-5 text-accent-violet" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">2. Capture Baseline</h3>
                </div>
                <CodeBlock
                  code={`render-diff baseline https://your-app.com \\
  --selector "canvas" \\
  --out ./baselines \\
  --frames 60 \\
  --wait-for "webgl-ready" \\
  --inject-timestamp 0 \\
  --viewport "1920,1080" \\
  --docker`}
                  language="bash"
                  showLineNumbers={false}
                  className="mt-auto"
                />
              </div>
            </SpotlightCard>

            <SpotlightCard variant="emerald" intensity={1} className="h-full flex flex-col">
              <div className="flex-1 flex flex-col p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent-emerald/10 flex items-center justify-center">
                    <GitBranch className="w-5 h-5 text-accent-emerald" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">3. Check for Regressions</h3>
                </div>
                <CodeBlock
                  code={`render-diff check https://preview-branch.com \\
  --selector "canvas" \\
  --baseline ./baselines \\
  --threshold 0.5 \\
  --max-frame-ms 20 \\
  --frames 60 \\
  --json \\
  --diff-out ./diffs \\
  --docker`}
                  language="bash"
                  showLineNumbers={false}
                  className="mt-auto"
                />
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </section>

      {/* Doc Sections */}
      <section className="section">
        <div className="container-base">
          <motion.header
            className="mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">Guides</h2>
            <p className="text-lg text-fg-muted">Deep-dive into each topic.</p>
          </motion.header>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {docs.map((doc) => (
              <motion.div
                key={doc.href}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <SpotlightCard variant="default" intensity={1} className="h-full flex flex-col">
                  <div className="flex-1 flex flex-col p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-bg-surface border border-border flex items-center justify-center">
                        <doc.icon className="w-5 h-5 text-fg-muted" />
                      </div>
                      <h3 className="font-display font-semibold text-lg">{doc.title}</h3>
                    </div>
                    <p className="text-fg-muted text-sm mb-6 flex-1">{doc.description}</p>
                    <Link href={doc.href} className="mt-auto">
                      <Button variant="ghost" className="w-full justify-center gap-2">
                        Read Guide
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}