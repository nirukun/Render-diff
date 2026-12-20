"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Copy, Check } from "lucide-react";

interface CodeTab {
  label: string;
  language: string;
  code: string;
  filename?: string;
}

interface CodeTabsProps {
  tabs: CodeTab[];
  className?: string;
  showLineNumbers?: boolean;
  defaultTab?: number;
  syncScroll?: boolean;
}

const LANGUAGES: Record<string, string> = {
  bash: "bash",
  sh: "bash",
  json: "json",
  yaml: "yaml",
  yml: "yaml",
  ts: "typescript",
  tsx: "typescript",
  js: "javascript",
  jsx: "javascript",
  python: "python",
  dockerfile: "dockerfile",
  docker: "dockerfile",
};

export function CodeTabs({
  tabs,
  className,
  showLineNumbers = true,
  defaultTab = 0,
  syncScroll = true,
}: CodeTabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const codeRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const indicatorRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleCopy = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>, index: number) => {
    if (!syncScroll) return;
    const target = e.currentTarget;
    codeRefs.current.forEach((ref, i) => {
      if (i !== index && ref) {
        ref.scrollTop = target.scrollTop;
        ref.scrollLeft = target.scrollLeft;
      }
    });
  };

  const activeTabData = tabs[activeTab];

  // Update indicator position when active tab changes
  useEffect(() => {
    const activeRef = tabRefs.current[activeTab];
    const indicator = indicatorRef.current;
    if (activeRef && indicator) {
      const rect = activeRef.getBoundingClientRect();
      const containerRect = activeRef.parentElement?.getBoundingClientRect();
      if (containerRect) {
        indicator.style.width = `${rect.width}px`;
        indicator.style.transform = `translateX(${rect.left - containerRect.left}px)`;
      }
    }
  }, [activeTab]);

  // Initialize indicator position
  useEffect(() => {
    const activeRef = tabRefs.current[activeTab];
    const indicator = indicatorRef.current;
    if (activeRef && indicator) {
      const rect = activeRef.getBoundingClientRect();
      const containerRect = activeRef.parentElement?.getBoundingClientRect();
      if (containerRect) {
        indicator.style.width = `${rect.width}px`;
        indicator.style.transform = `translateX(${rect.left - containerRect.left}px)`;
      }
    }
  }, []);

  return (
    <div className={cn("rounded-xl border border-border bg-bg-elevated overflow-hidden", className)}>
      {/* Tab bar */}
      <div className="relative flex items-center border-b border-border bg-bg-surface px-4 py-2">
        {/* Animated indicator */}
        <motion.div
          ref={indicatorRef}
          className="absolute bottom-0 h-0.5 bg-gradient-to-r from-accent-cyan to-accent-violet rounded-full"
          style={{ width: 0, transform: "translateX(0)" }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-1 z-10" role="tablist">
          {tabs.map((tab, index) => (
            <button
              key={index}
              ref={(el) => { tabRefs.current[index] = el; }}
              onClick={() => setActiveTab(index)}
              role="tab"
              aria-selected={index === activeTab}
              aria-controls={`code-panel-${index}`}
              id={`tab-${index}`}
              className={cn(
                "relative px-3 py-1.5 text-sm font-mono rounded transition-colors",
                "focus:outline-none focus:ring-2 focus:ring-accent-cyan/50",
                index === activeTab
                  ? "text-accent-cyan bg-accent-cyan/10"
                  : "text-fg-muted hover:text-fg hover:bg-bg-elevated"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1" />

        {showLineNumbers && (
          <button
            onClick={() => handleCopy(activeTabData.code)}
            className={cn(
              "p-1.5 rounded transition-colors",
              "hover:bg-bg-elevated text-fg-muted hover:text-accent-cyan"
            )}
            aria-label="Copy code"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        )}

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={cn(
            "p-1.5 rounded transition-colors",
            "hover:bg-bg-elevated text-fg-muted hover:text-fg"
          )}
          aria-label={isExpanded ? "Minimize" : "Maximize"}
        >
          {isExpanded ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
          )}
        </button>
      </div>

      {/* Code content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          id={`code-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className={cn("relative", isExpanded && "fixed inset-4 z-50 max-h-[90vh]")}
        >
          <div
            ref={(el) => { codeRefs.current.set(activeTab, el!); }}
            className={cn(
              "overflow-auto font-mono text-sm",
              "scrollbar-thin scrollbar-track-bg scrollbar-thumb-border",
              isExpanded ? "h-[90vh]" : "max-h-[500px]"
            )}
            onScroll={(e) => handleScroll(e, activeTab)}
            style={{ fontFamily: "var(--font-mono)" }}
          >
            <pre className="m-0 p-6" style={{ tabSize: 2 }}>
              <code
                className={cn("language-" + LANGUAGES[activeTabData.language], "hljs")}
                data-language={activeTabData.language}
              >
                {showLineNumbers &&
                  activeTabData.code.split("\n").map((line, i) => (
                    <span key={i} className="block select-none">
                      <span
                        className="inline-block w-8 text-right pr-4 text-fg-subtle select-none -ml-8"
                        aria-hidden="true"
                      >
                        {i + 1}
                      </span>
                      {line || " "}
                    </span>
                  ))}
                {!showLineNumbers && activeTabData.code}
              </code>
            </pre>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

interface SimpleCodeTabsProps {
  tabs: CodeTab[];
  className?: string;
  showLineNumbers?: boolean;
}

export function SimpleCodeTabs({ tabs, className, showLineNumbers = true }: SimpleCodeTabsProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleCopy = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn("rounded-xl border border-border bg-bg-elevated overflow-hidden", className)}>
      <div className="flex items-center border-b border-border bg-bg-surface px-4 py-2">
        <div className="flex items-center gap-1" role="tablist">
          {tabs.map((tab, index) => (
            <button
              key={index}
              onClick={() => setActiveTab(index)}
              role="tab"
              aria-selected={index === activeTab}
              className={cn(
                "px-3 py-1.5 text-sm font-mono rounded transition-colors",
                "focus:outline-none focus:ring-2 focus:ring-accent-cyan/50",
                index === activeTab
                  ? "text-accent-cyan bg-accent-cyan/10 border-b-2 border-accent-cyan"
                  : "text-fg-muted hover:text-fg hover:bg-bg-elevated"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <button
          onClick={() => handleCopy(tabs[activeTab].code)}
          className={cn(
            "p-1.5 rounded transition-colors",
            "hover:bg-bg-elevated text-fg-muted hover:text-accent-cyan"
          )}
          aria-label="Copy code"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="relative"
        >
          <div className="overflow-auto font-mono text-sm max-h-[500px]" style={{ fontFamily: "var(--font-mono)" }}>
            <pre className="m-0 p-6" style={{ tabSize: 2 }}>
              <code className={`language-${LANGUAGES[tabs[activeTab].language]}`}>
                {showLineNumbers &&
                  tabs[activeTab].code.split("\n").map((line, i) => (
                    <span key={i} className="block select-none">
                      <span
                        className="inline-block w-8 text-right pr-4 text-fg-subtle select-none -ml-8"
                        aria-hidden="true"
                      >
                        {i + 1}
                      </span>
                      {line || " "}
                    </span>
                  ))}
                {!showLineNumbers && tabs[activeTab].code}
              </code>
            </pre>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}