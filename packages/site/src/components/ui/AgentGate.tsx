"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { ArrowRight, ExternalLink } from "lucide-react";

interface AgentGateProps {
  children: React.ReactNode;
  href?: string;
  onClick?: (e: React.MouseEvent) => void;
  variant?: "primary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  fullWidth?: boolean;
  target?: string;
  rel?: string;
}

export function AgentGate({
  children,
  href,
  onClick,
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  type = "button",
  fullWidth = false,
  target,
  rel,
}: AgentGateProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const particleRef = useRef<any>(null);
  const particlesRef = useRef<Array<{ x: number; y: number; vx: number; vy: number; life: number }>>([]);

  const sizeClasses = {
    sm: "px-4 py-2 text-sm",
    md: "px-5 py-2.5 text-sm",
    lg: "px-7 py-3.5 text-base",
  };

  const variantStyles = {
    primary: {
      base: "bg-accent-cyan text-bg-deep font-semibold",
      hover: "hover:bg-accent-cyan-dim hover:shadow-glow",
      border: "border-transparent",
    },
    ghost: {
      base: "bg-bg-surface/60 text-fg-primary font-medium backdrop-blur-sm",
      hover: "hover:bg-bg-elevated hover:border-accent-cyan/60 hover:text-accent-cyan",
      border: "border-border-subtle",
    },
    outline: {
      base: "bg-transparent text-fg-primary font-medium",
      hover: "hover:bg-bg-elevated hover:border-accent-cyan",
      border: "border-border-subtle",
    },
  };

  const style = variantStyles[variant];

  const spawnParticles = (x: number, y: number) => {
    const count = 12;
    const newParticles = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const speed = 2 + Math.random() * 3;
      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
      };
    });
    particlesRef.current = [...particlesRef.current, ...newParticles];
  };

  // Animate particles
  useEffect(() => {
    let frame: number;
    const animate = () => {
      particlesRef.current = particlesRef.current
        .map((p) => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vx: p.vx * 0.95,
          vy: p.vy * 0.95 + 0.1, // gravity
          life: p.life - 0.02,
        }))
        .filter((p) => p.life > 0);
      frame = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    if (disabled) return;
    spawnParticles(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    onClick?.(e as React.MouseEvent<HTMLButtonElement>);
  };

  const handleMouseDown = () => !disabled && setIsPressed(true);
  const handleMouseUp = () => setIsPressed(false);
  const handleMouseLeave = () => setIsPressed(false);

  const Component = href ? "a" : "button";

  return (
    <motion.div
      className={cn(
        "relative inline-flex items-center justify-center rounded-lg",
        fullWidth && "w-full",
        disabled && "opacity-50 cursor-not-allowed pointer-events-none",
        className
      )}
      whileHover={!disabled ? { scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      onMouseEnter={() => !disabled && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Particle burst */}
      <AnimatePresence>
        {particlesRef.current.map((p, i) => (
          <motion.div
            key={i}
            className="absolute pointer-events-none w-1.5 h-1.5 rounded-full bg-accent-cyan"
            style={{ left: p.x, top: p.y }}
            initial={{ opacity: 1, scale: 1 }}
            animate={{ opacity: 0, scale: 0, x: p.vx * 30, y: p.vy * 30 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>

      {/* Portal ring effect */}
      <motion.div
        className={cn(
          "pointer-events-none absolute inset-0 rounded-lg border",
          variant === "primary"
            ? "border-accent-cyan/40"
            : "border-accent-cyan/50"
        )}
        animate={{
          scale: isHovered && !disabled ? 1.06 : 1,
          opacity: isHovered && !disabled ? 0.65 : 0,
        }}
        transition={{ duration: 0.25 }}
      />

      <Component
        ref={particleRef}
        href={href}
        target={target}
        rel={rel}
        onClick={handleClick}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        disabled={href ? undefined : disabled}
        type={href ? undefined : type}
        className={cn(
          "relative z-10 inline-flex items-center justify-center gap-2 font-display whitespace-nowrap",
          "rounded-lg border transition-all duration-200 ease-out",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-bg-deep",
          sizeClasses[size],
          fullWidth && "w-full",
          style.base,
          style.hover,
          style.border,
          isPressed && "scale-[0.98]",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        style={{
          transformOrigin: "center center",
        }}
      >
        {children}
        {target === "_blank" && <ExternalLink className="w-3.5 h-3.5 opacity-70" />}
      </Component>
    </motion.div>
  );
}