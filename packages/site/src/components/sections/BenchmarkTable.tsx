"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@/components/ui";
import { BackgroundGrid } from "@/components/ui/BackgroundGrid";

const benchmarkData = [
  { scenario: "Three.js — Instanced Cubes (10k)", baseline: "8.2ms", current: "24.1ms", delta: "+194%", status: "fail" },
  { scenario: "PixiJS — Particle System (5k)", baseline: "11.1ms", current: "14.8ms", delta: "+33%", status: "fail" },
  { scenario: "Raw WebGL — Procedural Noise", baseline: "5.6ms", current: "5.5ms", delta: "-1.8%", status: "pass" },
  { scenario: "Canvas 2D — Real-time Charts", baseline: "9.3ms", current: "9.1ms", delta: "-2.1%", status: "pass" },
  { scenario: "Three.js — Post-processing", baseline: "12.4ms", current: "18.7ms", delta: "+51%", status: "fail" },
  { scenario: "Canvas 2D — Game Loop", baseline: "6.8ms", current: "6.9ms", delta: "+1.5%", status: "pass" },
];

export function BenchmarkTable() {
  return (
    <section className="section relative" aria-labelledby="benchmarks-heading">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <BackgroundGrid variant="lines" opacity={0.015} size={60} animate speed={3} />
      </div>

      <div className="container-base">
        <motion.header
          className="max-w-2xl mx-auto text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <h2 id="benchmarks-heading" className="text-3xl lg:text-4xl font-display font-semibold tracking-tight mb-4">
            Frame-Time <span className="gradient-text-cyan">Benchmarks</span>
          </h2>
          <p className="text-lg text-fg-muted">
            Frame-time trends across test scenarios. Red = regression over threshold.
          </p>
        </motion.header>

        <motion.div
          className="overflow-x-auto rounded-xl border border-border bg-bg-elevated"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <Table>
            <TableCaption>Average frame time over 60 frames. Threshold: 20ms / +25% delta.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Scenario</TableHead>
                <TableHead className="text-right">Baseline</TableHead>
                <TableHead className="text-right">Current</TableHead>
                <TableHead className="text-right">Delta</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {benchmarkData.map((row, index) => (
                <motion.tr
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
                  className="hover:bg-bg-surface transition-colors"
                >
                  <TableCell className="font-medium">{row.scenario}</TableCell>
                  <TableCell className="font-mono text-right">{row.baseline}</TableCell>
                  <TableCell className="font-mono text-right">{row.current}</TableCell>
                  <TableCell className={cn("font-mono font-medium text-right", row.delta.startsWith("+") ? "text-red-400" : "text-emerald-400")}>
                    {row.delta}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium",
                      row.status === "pass"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-red-500/10 text-red-400"
                    )}>
                      {row.status === "pass" ? "✓ Pass" : "✗ Fail"}
                    </span>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </motion.div>

        <motion.div
          className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <div className="rounded-lg border border-border bg-bg-surface p-4 text-center">
            <div className="font-display text-3xl font-semibold text-red-400">3</div>
            <div className="text-sm text-fg-muted">Regressions Detected</div>
          </div>
          <div className="rounded-lg border border-border bg-bg-surface p-4 text-center">
            <div className="font-display text-3xl font-semibold text-emerald-400">3</div>
            <div className="text-sm text-fg-muted">Within Baseline</div>
          </div>
          <div className="rounded-lg border border-border bg-bg-surface p-4 text-center">
            <div className="font-display text-3xl font-semibold text-amber-400">+194%</div>
            <div className="text-sm text-fg-muted">Max Delta</div>
          </div>
          <div className="rounded-lg border border-border bg-bg-surface p-4 text-center">
            <div className="font-display text-3xl font-semibold text-fg">6</div>
            <div className="text-sm text-fg-muted">Scenarios Tested</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}