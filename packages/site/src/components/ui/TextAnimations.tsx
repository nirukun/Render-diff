"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SplitTextProps {
  text: string;
  splitBy?: "chars" | "words" | "lines";
  delay?: number;
  duration?: number;
  stagger?: number;
  className?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";
  style?: React.CSSProperties;
  children?: never;
}

export function SplitText({
  text,
  splitBy = "chars",
  delay = 0,
  duration = 0.6,
  stagger = 0.03,
  className,
  as: Component = "div",
  style,
  ...props
}: SplitTextProps) {
  const [splitText, setSplitText] = useState<string[]>([]);

  useEffect(() => {
    if (splitBy === "chars") {
      setSplitText(text.split(""));
    } else if (splitBy === "words") {
      setSplitText(text.split(" ").map((w, i) => (i > 0 ? " " + w : w)));
    } else {
      setSplitText(text.split("\n"));
    }
  }, [text, splitBy]);

  if (splitText.length === 0) return null;

  const componentStyle: React.CSSProperties = { display: "inline-block", ...(style as React.CSSProperties) };

  return (
    <Component
      className={cn("inline-block", className)}
      style={componentStyle}
      {...props}
      aria-label={text}
    >
      <motion.span
        aria-hidden="true"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              delay,
              staggerChildren: stagger,
            },
          },
        }}
        style={{ display: "inline-block" }}
      >
        {splitText.map((char, i) => (
          <motion.span
            key={i}
            variants={{
              hidden: { opacity: 0, y: "1.2em", rotateX: -90 },
              visible: {
                opacity: 1,
                y: 0,
                rotateX: 0,
                transition: { duration, ease: [0.25, 0.46, 0.45, 0.94] },
              },
            }}
            style={{ display: "inline-block", willChange: "transform, opacity" }}
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        ))}
      </motion.span>
    </Component>
  );
}

interface BlurTextProps {
  text: string;
  delay?: number;
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function BlurText({ text, delay = 0, duration = 0.8, className, style, ...props }: BlurTextProps) {
  return (
    <motion.span
      className={cn("inline-block", className)}
      style={style as any}
      initial={{ filter: "blur(20px)", opacity: 0 }}
      animate={{ filter: "blur(0px)", opacity: 1 }}
      transition={{ delay, duration, ease: [0.25, 0.46, 0.45, 0.94] }}
      {...props}
    >
      {text}
    </motion.span>
  );
}

interface DecryptedTextProps {
  text: string;
  delay?: number;
  duration?: number;
  charset?: string;
  className?: string;
}

export function DecryptedText({ text, delay = 0, duration = 1.2, charset = "01▲▼◆◇■□", className, ...props }: DecryptedTextProps) {
  const [displayText, setDisplayText] = useState("");
  const resolvedRef = useRef(false);

  useEffect(() => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;

    const chars = charset.split("");
    let iteration = 0;
    const maxIterations = 15;
    const targetText = text;

    const interval = setInterval(() => {
      setDisplayText(
        targetText
          .split("")
          .map((char, i) => {
            if (char === " ") return " ";
            if (iteration >= maxIterations) return targetText[i];
            if (i < iteration) return targetText[i];
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("")
      );
      iteration++;
      if (iteration > maxIterations + targetText.length) {
        clearInterval(interval);
        setDisplayText(targetText);
      }
    }, duration * 1000 / (maxIterations + targetText.length));

    const timeout = setTimeout(() => {
      clearInterval(interval);
      setDisplayText(targetText);
    }, delay * 1000 + duration * 1000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [text, delay, duration, charset]);

  return (
    <span
      className={cn("font-mono inline-block", className)}
      {...props}
      aria-label={text}
    >
      {displayText}
    </span>
  );
}

interface CountUpProps {
  end: number;
  start?: number;
  duration?: number;
  delay?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  separator?: string;
  className?: string;
}

export function CountUp({
  end,
  start = 0,
  duration = 2,
  delay = 0,
  decimals = 0,
  prefix = "",
  suffix = "",
  separator = ",",
  className,
  ...props
}: CountUpProps) {
  const [count, setCount] = useState(start);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const startTime = performance.now() + delay * 1000;
    const endTime = startTime + duration * 1000;

    const animate = (now: number) => {
      if (now < startTime) {
        requestAnimationFrame(animate);
        return;
      }

      const progress = Math.min(1, (now - startTime) / (duration * 1000));
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (end - start) * eased;

      setCount(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    requestAnimationFrame(animate);
  }, [end, start, duration, delay]);

  const formatted = count.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).replace(/,/g, separator);

  return (
    <span
      className={cn("font-mono inline-block", className)}
      {...props}
      aria-label={`${prefix}${end}${suffix}`}
    >
      {prefix}{formatted}{suffix}
    </span>
  );
}

interface ShinyTextProps {
  text: string;
  delay?: number;
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function ShinyText({ text, delay = 0, duration = 2, className, style, ...props }: ShinyTextProps) {
  return (
    <motion.span
      className={cn("relative inline-block overflow-hidden bg-gradient-to-r from-fg via-accent-cyan to-fg bg-[length:200%_100%] bg-clip-text text-transparent", className)}
      style={style as any}
      initial={{ backgroundPosition: "200% 0" }}
      animate={{ backgroundPosition: "-200% 0" }}
      transition={{ delay, duration, ease: "linear", repeat: Infinity, repeatDelay: 3 }}
      {...props}
    >
      {text}
    </motion.span>
  );
}