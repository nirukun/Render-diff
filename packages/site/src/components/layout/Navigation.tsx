"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface NavItem {
  href: string;
  label: string;
  description?: string;
}

interface NavigationProps {
  items: NavItem[];
  className?: string;
  variant?: "pills" | "underline" | "cards";
}

export function Navigation({ items, className = "", variant = "pills" }: NavigationProps) {
  const pathname = usePathname();

  const variants = {
    pills: (isActive: boolean) => cn(
      "px-4 py-2 rounded-lg text-sm font-medium transition-all",
      isActive
        ? "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/30"
        : "text-fg-secondary hover:text-fg-primary hover:bg-bg-elevated"
    ),
    underline: (isActive: boolean) => cn(
      "px-2 py-2 text-sm font-medium transition-colors relative",
      isActive
        ? "text-accent-cyan"
        : "text-fg-secondary hover:text-fg-primary"
    ),
    cards: (isActive: boolean) => cn(
      "p-4 rounded-xl border transition-all",
      isActive
        ? "border-accent-cyan/50 bg-accent-cyan/5 text-accent-cyan"
        : "border-border-subtle bg-bg-elevated text-fg-secondary hover:border-accent-cyan/30 hover:text-fg-primary"
    ),
  };

  const getVariantClass = variants[variant];

  return (
    <nav className={cn("flex flex-wrap gap-2", className)} aria-label="Navigation">
      {items.map((item, index) => {
        const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));

        return (
          <motion.div
            key={item.href}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <Link
              href={item.href}
              className={getVariantClass(isActive)}
              aria-current={isActive ? "page" : undefined}
            >
              {variant === "cards" && item.description ? (
                <div>
                  <div className="font-display font-medium">{item.label}</div>
                  <div className="text-xs text-fg-muted mt-1">{item.description}</div>
                </div>
              ) : (
                item.label
              )}
            </Link>
          </motion.div>
        );
      })}
    </nav>
  );
}

// Breadcrumbs component
interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className = "" }: BreadcrumbsProps) {
  return (
    <nav className={cn("flex items-center gap-2 text-sm", className)} aria-label="Breadcrumb">
      <ol className="flex items-center gap-2">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-2">
            {index > 0 && (
              <span className="text-fg-muted" aria-hidden="true">/</span>
            )}
            {item.href ? (
              <Link
                href={item.href}
                className={cn(
                  "transition-colors",
                  index === items.length - 1
                    ? "text-fg-primary font-medium"
                    : "text-fg-secondary hover:text-accent-cyan"
                )}
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-fg-primary font-medium" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}