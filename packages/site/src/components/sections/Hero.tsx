"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";
import { ArrowRight, Sparkles } from "lucide-react";
import { SplitText, CountUp, BlurText } from "@/components/ui/TextAnimations";
import { LiveDiffSimulator } from "@/components/ui/LiveDiffSimulator";
import { Aurora, BackgroundGrid } from "@/components/ui/BackgroundGrid";

export function Hero() {
  return (
    <section className="relative border-b border-border bg-bg overflow-hidden" aria-labelledby="hero-heading">
      {/* Background effects */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <Aurora intensity={0.6} />
        <BackgroundGrid variant="lines" opacity={0.02} size={60} animate speed={8} />
        <BackgroundGrid variant="dots" opacity={0.015} size={40} animate speed={5} />
      </div>

      <div className="container-base relative pt-20 pb-16 lg:pt-28 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left column: Value proposition */}
          <div className="lg:col-span-6">
            <motion.div
              className="inline-flex items-center gap-2 rounded-full border border-border bg-bg-surface px-4 py-1.5 text-xs font-medium text-fg-muted mb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <Sparkles className="w-4 h-4 text-accent-cyan" />
              <BlurText text="Deterministic WebGL & Canvas CI" delay={0.2} duration={1} />
            </motion.div>

            <motion.h1
              id="hero-heading"
              className="text-4xl sm:text-5xl lg:text-6xl font-display font-semibold tracking-tight text-fg leading-[1.05] mb-6 text-balance"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <SplitText
                text="Visual Regression for "
                splitBy="words"
                delay={0.2}
                duration={0.5}
                stagger={0.08}
                as="span"
              />
              <SplitText
                text="WebGL & Canvas"
                splitBy="words"
                delay={0.3}
                duration={0.5}
                stagger={0.08}
                as="span"
                className="gradient-text"
              />
            </motion.h1>

            <motion.p
              className="text-base sm:text-lg text-fg-muted mb-8 leading-relaxed max-w-xl"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              Catch broken shaders, flipped projection matrices, and 3× frame-time
              regressions before they ship. Headless Chromium,{" "}
              <code className="font-mono text-sm bg-bg-surface px-2 py-0.5 rounded border border-border">
                pixelmatch
              </code>{" "}
              diffs, and Docker parity.
            </motion.p>

            <motion.div
              className="flex flex-wrap items-center gap-3 mb-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <Link href="/docs/getting-started">
                <Button variant="primary" size="lg" className="inline-flex items-center gap-2">
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/showcase">
                <Button variant="ghost" size="lg">
                  Interactive Showcase
                </Button>
              </Link>
            </motion.div>

            <motion.div
              className="grid grid-cols-3 gap-4 border-t border-border pt-6 max-w-md"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <div className="text-center">
                <CountUp end={0.01} decimals={2} suffix="%" duration={1.5} delay={0.5} className="font-display text-2xl font-semibold text-fg" />
                <div className="text-xs text-fg-subtle mt-1">Pixel diff precision</div>
              </div>
              <div className="text-center">
                <CountUp end={1} suffix="ms" duration={1.5} delay={0.7} className="font-display text-2xl font-semibold text-fg" />
                <div className="text-xs text-fg-subtle mt-1">RAF timing delta</div>
              </div>
              <div className="text-center">
                <CountUp end={100} suffix="%" duration={1.5} delay={0.9} className="font-display text-2xl font-semibold text-fg" />
                <div className="text-xs text-fg-subtle mt-1">Docker parity</div>
              </div>
            </motion.div>
          </div>

          {/* Right column: Live interactive diff preview */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <LiveDiffSimulator />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}