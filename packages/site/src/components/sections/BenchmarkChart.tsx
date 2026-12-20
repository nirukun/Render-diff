"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const benchmarkData = [
  { pr: "main", baseline: 16.2, current: 16.2, threshold: 20 },
  { pr: "#124", baseline: 16.2, current: 16.8, threshold: 20 },
  { pr: "#125", baseline: 16.2, current: 17.1, threshold: 20 },
  { pr: "#126", baseline: 16.2, current: 18.5, threshold: 20 },
  { pr: "#127", baseline: 16.2, current: 19.2, threshold: 20 },
  { pr: "#128", baseline: 16.2, current: 22.8, threshold: 20 },
  { pr: "#129", baseline: 16.2, current: 17.9, threshold: 20 },
  { pr: "#130", baseline: 16.2, current: 16.5, threshold: 20 },
];

export function BenchmarkChart() {
  return (
    <section className="py-20 lg:py-28 bg-bg-surface relative">
      <div className="absolute inset-0 bg-grid opacity-10" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          className="mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="font-display text-4xl sm:text-5xl font-bold mb-4">
            Frame-Time <span className="gradient-text">Across PRs</span>
          </h2>
          <p className="text-lg text-fg-secondary max-w-2xl">
            Track performance trends. Catch regressions before they hit production.
            Red line = threshold (20ms). Green = baseline (16.2ms).
          </p>
        </motion.div>

        <motion.div
          className="bg-bg-elevated border border-border-subtle rounded-xl p-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={benchmarkData} margin={{ top: 10, right: 30, left: 20, bottom: 10 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#1E2A3A"
                  vertical={false}
                />
                <XAxis
                  dataKey="pr"
                  stroke="#5B6B7A"
                  fontSize={12}
                  fontFamily="var(--font-mono)"
                  tickLine={false}
                  axisLine={{ stroke: "#1E2A3A" }}
                />
                <YAxis
                  stroke="#5B6B7A"
                  fontSize={12}
                  fontFamily="var(--font-mono)"
                  tickLine={false}
                  axisLine={{ stroke: "#1E2A3A" }}
                  tickFormatter={(value) => `${value}ms`}
                  domain={[0, 30]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111827",
                    border: "1px solid #1E2A3A",
                    borderRadius: "10px",
                    boxShadow: "0 12px 48px rgba(0, 0, 0, 0.5)",
                  }}
                  labelStyle={{ color: "#F8FAFC", fontFamily: "var(--font-mono)" }}
                  itemStyle={{ fontFamily: "var(--font-body)" }}
                  formatter={(value: number) => [`${value.toFixed(1)}ms`, ""]}
                />
                <Legend
                  wrapperStyle={{ paddingTop: "20px" }}
                  formatter={(value) => [
                    value === "current" ? "Current PR" : value === "baseline" ? "Baseline" : "Threshold",
                    value,
                  ]}
                />
                {/* Threshold line */}
                <Line
                  type="monotone"
                  dataKey="threshold"
                  stroke="#FBBF24"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                  isAnimationActive={false}
                />
                {/* Baseline line */}
                <Line
                  type="monotone"
                  dataKey="baseline"
                  stroke="#00F0E0"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                  isAnimationActive={false}
                />
                {/* Current line */}
                <Line
                  type="monotone"
                  dataKey="current"
                  stroke="#00F0E0"
                  strokeWidth={3}
                  dot={{ r: 5, strokeWidth: 2, fill: "#0A0F1A" }}
                  activeDot={{ r: 7, fill: "#00F0E0" }}
                  isAnimationActive={true}
                  animationDuration={800}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-center gap-6 mt-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-1 bg-accent-cyan rounded" />
              <span className="text-sm text-fg-secondary">Current PR</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-1 bg-accent-cyan rounded" style={{ borderTop: "2px dashed #00F0E0" }} />
              <span className="text-sm text-fg-secondary">Baseline</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-1 bg-accent-amber rounded" style={{ borderTop: "2px dashed #FBBF24" }} />
              <span className="text-sm text-fg-secondary">Threshold (20ms)</span>
            </div>
          </div>

          {/* Status badges */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            {benchmarkData.slice(-3).map((d, i) => (
              <motion.span
                key={d.pr}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-mono font-medium",
                  d.current > d.threshold
                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                    : "bg-green-500/20 text-green-400 border border-green-500/30"
                )}
              >
                {d.pr}: {d.current.toFixed(1)}ms {d.current > d.threshold ? "⚠" : "✓"}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}