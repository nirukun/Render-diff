"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlowCardProps {
  children: React.ReactNode;
  className?: string;
  href?: string;
  onClick?: () => void;
  glowColor?: string;
  intensity?: "subtle" | "medium" | "strong";
  padding?: "none" | "sm" | "md" | "lg";
}

export function GlowCard({
  children,
  className = "",
  href,
  onClick,
  glowColor = "#00F0E0",
  intensity = "medium",
  padding = "md",
}: GlowCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const intensityValues = {
    subtle: { glow: 0.15, border: 0.3, scale: 1.01 },
    medium: { glow: 0.3, border: 0.6, scale: 1.02 },
    strong: { glow: 0.5, border: 1, scale: 1.03 },
  };

  const config = intensityValues[intensity];

  const paddingClasses = {
    none: "",
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const Component = href ? "a" : "div";

  return (
    <motion.div
      ref={cardRef}
      className={cn(
        "relative group rounded-xl bg-bg-elevated border border-border-subtle",
        "transition-all duration-300 ease-out",
        paddingClasses[padding],
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseMove={handleMouseMove}
      whileHover={{ scale: config.scale, y: -4 }}
      style={{
        boxShadow: isHovered
          ? `0 0 40px ${glowColor}${Math.round(config.glow * 255).toString(16).padStart(2, "0")},
             0 20px 60px rgba(0, 0, 0, 0.5)`
          : "0 4px 24px rgba(0, 0, 0, 0.4)",
        borderColor: isHovered ? glowColor : "rgba(30, 42, 58, 1)",
      }}
    >
      {/* Animated border glow */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            className="absolute inset-0 rounded-xl pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at ${mousePos.x}px ${mousePos.y}px, ${glowColor}40 0%, transparent 70%)`,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
        )}
      </AnimatePresence>

      {/* Corner accents */}
      <div className="absolute inset-0 rounded-xl pointer-events-none overflow-hidden">
        {["top-left", "top-right", "bottom-left", "bottom-right"].map((corner) => (
          <motion.div
            key={corner}
            className="absolute w-8 h-8 border-2"
            style={{
              [corner.includes("top") ? "top" : "bottom"]: 0,
              [corner.includes("left") ? "left" : "right"]: 0,
              borderColor: glowColor,
              borderRadius: corner
                .split("-")
                .map((side) => (side === "top" || side === "left" ? "100%" : "0"))
                .join(" "),
              opacity: isHovered ? 1 : 0,
            }}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          />
        ))}
      </div>

      <Component
        href={href}
        onClick={onClick}
        className="relative z-10"
        style={{ textDecoration: "none", color: "inherit" }}
      >
        {children}
      </Component>
    </motion.div>
  );
}