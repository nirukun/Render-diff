"use client";

import { forwardRef, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "secondary";
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", asChild = false, children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center gap-2 font-sans font-medium transition-all duration-120 ease-out rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

    const variants = {
      primary: "bg-brand text-white border-brand hover:bg-brand-hover hover:border-brand-hover active:scale-[0.98] disabled:opacity-50",
      ghost: "bg-transparent text-ink border-line-strong hover:bg-brand-light hover:border-brand hover:text-ink disabled:opacity-50",
      secondary: "bg-transparent text-ink-soft border-line hover:bg-paper-alt hover:border-line-strong hover:text-ink disabled:opacity-50",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-xs",
      md: "px-5 py-2 text-sm",
      lg: "px-6 py-3 text-base",
    };

    const Component = asChild ? "span" : "button";

    return (
      <Component
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

Button.displayName = "Button";