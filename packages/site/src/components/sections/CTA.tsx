"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui";
import { BackgroundGrid, Aurora } from "@/components/ui/BackgroundGrid";

export function CTA() {
  return (
    <section className="section relative overflow-hidden" aria-labelledby="cta-heading">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <Aurora intensity={0.8} />
        <BackgroundGrid variant="lines" opacity={0.03} size={60} animate speed={6} />
      </div>

      <div className="container-tight text-center relative">
        <motion.div
          className="inline-flex items-center gap-2 rounded-full border border-border bg-bg-surface px-4 py-1.5 text-xs font-medium text-fg-muted mb-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <span className="w-2 h-2 rounded-full bg-accent-cyan animate-pulse" />
          <span>Ready for production CI</span>
        </motion.div>

        <motion.h2
          id="cta-heading"
          className="text-3xl lg:text-4xl xl:text-5xl font-display font-semibold tracking-tight mb-6 text-balance"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          Catch <span className="gradient-text">Visual Regressions</span> Before They Ship
        </motion.h2>

        <motion.p
          className="text-lg text-fg-muted mb-10 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          Add render-diff to your CI pipeline in minutes. Zero config, Docker parity, actionable diffs.
        </motion.p>

        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <Link href="/docs/getting-started">
            <Button variant="primary" size="lg" className="min-w-[180px]">
              Get Started Free
            </Button>
          </Link>
          <Link href="https://github.com/render-diff/render-diff" target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="lg" className="border-border text-fg hover:bg-bg-surface hover:text-accent-cyan min-w-[180px]">
              Star on GitHub
            </Button>
          </Link>
        </motion.div>

        <motion.div
          className="mt-10 flex flex-wrap items-center justify-center gap-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <code className="font-mono bg-bg-surface border border-border px-3 py-1.5 rounded text-sm text-fg-muted">
            npm install -g @render-diff/cli
          </code>
          <code className="font-mono bg-bg-surface border border-border px-3 py-1.5 rounded text-sm text-fg-muted">
            docker pull ghcr.io/render-diff/cli
          </code>
        </motion.div>
      </div>
    </section>
  );
}