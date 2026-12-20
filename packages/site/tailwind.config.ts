import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "var(--bg)",
          elevated: "var(--bg-elevated)",
          surface: "var(--bg-surface)",
          hover: "var(--bg-hover)",
        },
        fg: {
          DEFAULT: "var(--fg)",
          muted: "var(--fg-muted)",
          subtle: "var(--fg-subtle)",
        },
        border: {
          DEFAULT: "var(--border)",
          strong: "var(--border-strong)",
        },
        accent: {
          cyan: "var(--accent-cyan)",
          "cyan-dim": "var(--accent-cyan-dim)",
          violet: "var(--accent-violet)",
          "violet-dim": "var(--accent-violet-dim)",
          emerald: "var(--accent-emerald)",
          amber: "var(--accent-amber)",
          red: "var(--accent-red)",
        },
        success: "var(--success)",
        error: "var(--error)",
        warning: "var(--warning)",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      maxWidth: {
        tight: "var(--container-tight)",
        base: "var(--container-base)",
        wide: "var(--container-wide)",
      },
      borderRadius: {
        DEFAULT: "6px",
        lg: "10px",
        xl: "12px",
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        "glow-cyan": "var(--shadow-glow-cyan)",
        "glow-violet": "var(--shadow-glow-violet)",
      },
      transitionDuration: {
        fast: "var(--duration-fast)",
        base: "var(--duration-base)",
        slow: "var(--duration-slow)",
        slower: "var(--duration-slower)",
      },
      transitionTimingFunction: {
        DEFAULT: "var(--ease)",
        out: "var(--ease-out)",
        spring: "var(--ease-spring)",
      },
      backgroundImage: {
        "spotlight": "var(--spotlight)",
        "spotlight-violet": "var(--spotlight-violet)",
        "aurora": "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(0, 229, 255, 0.12), transparent), radial-gradient(ellipse 60% 40% at 100% 50%, rgba(184, 155, 255, 0.08), transparent), radial-gradient(ellipse 50% 60% at 0% 100%, rgba(0, 255, 136, 0.06), transparent)",
        "grid": "linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px)",
        "dot-grid": "radial-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid": "48px 48px",
        "dot-grid": "32px 32px",
      },
    },
  },
  plugins: [],
};

export default config;