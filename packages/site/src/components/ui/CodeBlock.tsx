"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  highlightLines?: number[];
  className?: string;
}

export function CodeBlock({
  code,
  language = "bash",
  filename,
  showLineNumbers = true,
  highlightLines = [],
  className = "",
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code.split("\n");

  return (
    <div className={cn("code-block", className)}>
      <div className="code-block-header">
        <span>{filename || language}</span>
        <button
          className={cn("copy-btn btn-secondary px-2 py-1", copied && "copied")}
          onClick={handleCopy}
          aria-label="Copy to clipboard"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre>
        <code className={`language-${language}`}>
          {showLineNumbers && (
            <span className="line-numbers" aria-hidden="true">
              {lines.map((_, i) => (
                <span key={i} className={cn("block", highlightLines.includes(i + 1) && "bg-brand-light")}>
                  {i + 1}
                </span>
              ))}
            </span>
          )}
          {lines.map((line, i) => (
            <span key={i} className={cn("block", highlightLines.includes(i + 1) && "bg-brand-light")}>
              {line || " "}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}