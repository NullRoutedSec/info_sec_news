"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { clsx } from "clsx";

interface TerminalPromptProps {
  children: React.ReactNode;
  className?: string;
}

export function TerminalPrompt({ children, className }: TerminalPromptProps) {
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";

  if (!isCrt) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span className={clsx("font-mono", className)}>
      <span className="text-terminal-green-dim mr-1">&gt;</span>
      {children}
      <span className="inline-block w-2 h-4 ml-1 bg-terminal-green align-middle animate-blink" />
    </span>
  );
}
