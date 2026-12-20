"use client";

import { useRef, useState, useEffect } from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface SpotlightCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "violet" | "emerald";
  intensity?: number;
  onMouseMove?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseLeave?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export function SpotlightCard({
  children,
  className,
  variant = "default",
  intensity = 1,
  style,
  onMouseMove,
  onMouseLeave,
  ...props
}: SpotlightCardProps) {
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [isHovering, setIsHovering] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setMousePos({ x, y });
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsHovering(false);
    onMouseLeave?.(e);
  };

  const handleMouseEnter = () => {
    setIsHovering(true);
  };

  const spotlightStyle = {
    "--mouse-x": `${mousePos.x}%`,
    "--mouse-y": `${mousePos.y}%`,
  } as React.CSSProperties;

  const variantColors = {
    default: "rgba(0, 229, 255, 0.06)",
    violet: "rgba(184, 155, 255, 0.05)",
    emerald: "rgba(0, 255, 136, 0.04)",
  };

  const glowColors = {
    default: "rgba(0, 229, 255, 0.15)",
    violet: "rgba(184, 155, 255, 0.12)",
    emerald: "rgba(0, 255, 136, 0.10)",
  };

  // Use a regular div for the outer container to avoid Framer Motion style type issues
  // The motion.div is only used for the initial/whileInView animation
  const containerStyle: React.CSSProperties = {
    ...spotlightStyle,
    ...(style as React.CSSProperties),
    boxShadow: isHovering ? `0 0 60px ${glowColors[variant]}` : undefined,
  };

  return (
    <div
      ref={cardRef}
      className={cn(
        "relative rounded-xl bg-bg-elevated border border-border overflow-hidden",
        "transition-all duration-300 ease-out",
        "hover:border-border-strong hover:shadow-lg",
        className
      )}
      style={containerStyle}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="absolute inset-0"
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${variantColors[variant]}, transparent 60%)`,
            opacity: isHovering ? intensity : 0,
            transition: "opacity 0.5s ease-out",
          }}
          aria-hidden="true"
        />
        <div className="relative p-6" style={{ zIndex: 1 }}>
          {children}
        </div>
      </motion.div>
    </div>
  );
}

interface BorderBeamCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: React.ReactNode;
  className?: string;
  duration?: number;
  color?: "cyan" | "violet" | "emerald" | "gradient";
}

export function BorderBeamCard({
  children,
  className,
  duration = 8,
  color = "gradient",
  ...props
}: BorderBeamCardProps) {
  const beamColors = {
    cyan: "linear-gradient(90deg, var(--accent-cyan), transparent)",
    violet: "linear-gradient(90deg, var(--accent-violet), transparent)",
    emerald: "linear-gradient(90deg, var(--accent-emerald), transparent)",
    gradient: "linear-gradient(90deg, var(--accent-cyan), var(--accent-violet), var(--accent-emerald), var(--accent-cyan))",
  };

  return (
    <motion.div
      className={cn(
        "relative rounded-xl bg-bg-elevated border border-border overflow-hidden",
        "transition-all duration-300 ease-out",
        "hover:border-border-strong hover:shadow-lg",
        className
      )}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      {...props}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="absolute -top-1 -left-1 -right-1 -bottom-1"
          style={{
            background: beamColors[color],
            backgroundSize: "300% 100%",
            animation: `borderBeam ${duration}s linear infinite`,
            borderRadius: "inherit",
            mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            maskComposite: "xor",
            WebkitMaskComposite: "xor",
            opacity: 0.5,
          }}
        />
      </div>
      <div className="relative p-6" style={{ zIndex: 1 }}>
        {children}
      </div>
      <style jsx global>{`
        @keyframes borderBeam {
          0% { background-position: 0% 50%; }
          100% { background-position: 300% 50%; }
        }
      `}</style>
    </motion.div>
  );
}

interface TiltedCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  perspective?: number;
  onMouseMove?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseLeave?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export function TiltedCard({
  children,
  className,
  maxTilt = 8,
  perspective = 1000,
  onMouseMove,
  onMouseLeave,
  ...props
}: TiltedCardProps) {
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = (e.clientX - centerX) / (rect.width / 2);
    const deltaY = (e.clientY - centerY) / (rect.height / 2);

    setRotate({
      x: -deltaY * maxTilt,
      y: deltaX * maxTilt,
    });

    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    setRotate({ x: 0, y: 0 });
    setIsHovering(false);
    onMouseLeave?.(e);
  };

  const handleMouseEnter = () => {
    setIsHovering(true);
  };

  // Use a regular div for the outer container to avoid Framer Motion style type issues
  const containerStyle: React.CSSProperties = {
    transform: isHovering ? `perspective(${perspective}px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(1.02, 1.02, 1.02)` : undefined,
    transformStyle: "preserve-3d",
    transition: "transform 0.1s ease-out",
  };

  return (
    <div
      ref={cardRef}
      className={cn(
        "relative rounded-xl bg-bg-elevated border border-border overflow-hidden",
        "transition-all duration-300 ease-out",
        "hover:border-border-strong hover:shadow-lg",
        className
      )}
      style={containerStyle}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="absolute inset-0"
      >
        <div className="relative p-6" style={{ zIndex: 1 }}>
          {children}
        </div>
      </motion.div>
    </div>
  );
}