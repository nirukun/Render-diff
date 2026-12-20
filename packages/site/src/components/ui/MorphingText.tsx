"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface MorphingTextProps {
  values: string[];
  className?: string;
  interval?: number;
  transitionDuration?: number;
  separator?: string;
}

export function MorphingText({
  values,
  className = "",
  interval = 2000,
  transitionDuration = 500,
  separator = "",
}: MorphingTextProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [displayValue, setDisplayValue] = useState(values[0] || "");
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    let timer: NodeJS.Timeout;

    const cycle = async () => {
      if (!isMounted.current || values.length <= 1) return;

      // Wait for interval
      await new Promise((resolve) => {
        timer = setTimeout(resolve, interval);
      });

      if (!isMounted.current) return;

      setCurrentIndex((prev) => (prev + 1) % values.length);
    };

    cycle();

    return () => {
      isMounted.current = false;
      if (timer) clearTimeout(timer);
    };
  }, [values, interval]);

  useEffect(() => {
    if (values[currentIndex] !== undefined) {
      setDisplayValue(values[currentIndex]);
    }
  }, [currentIndex, values]);

  return (
    <span className={cn("inline-block min-w-[120px]", className)}>
      <AnimatePresence mode="wait">
        <motion.span
          key={displayValue}
          initial={{ opacity: 0, y: 10, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.9 }}
          transition={{ duration: transitionDuration / 1000, ease: [0.4, 0, 0.2, 1] }}
          className="inline-block"
        >
          {displayValue}
        </motion.span>
      </AnimatePresence>
      {separator && <span className="ml-2 text-fg-muted">{separator}</span>}
    </span>
  );
}

interface MorphingNumberProps {
  value: number;
  className?: string;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}

export function MorphingNumber({
  value,
  className = "",
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1000,
}: MorphingNumberProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (value === prevValueRef.current) return;

    const start = prevValueRef.current;
    const end = value;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (end - start) * eased;
      setDisplayValue(current);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
    prevValueRef.current = value;

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [value, duration]);

  return (
    <span className={cn("font-display font-medium tabular-nums", className)}>
      {prefix}
      {displayValue.toFixed(decimals)}
      {suffix}
    </span>
  );
}