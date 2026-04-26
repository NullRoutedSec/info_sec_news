"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { clsx } from "clsx";
import type { CveSeverity } from "@/types/cve";

interface SeverityBadgeProps {
  severity: CveSeverity | null;
  score?: number | null;
  size?: "sm" | "md";
}

const SEVERITY_STYLES: Record<CveSeverity, string> = {
  CRITICAL: "text-severity-critical border-severity-critical/40 bg-severity-critical/10",
  HIGH: "text-severity-high border-severity-high/40 bg-severity-high/10",
  MEDIUM: "text-severity-medium border-severity-medium/40 bg-severity-medium/10",
  LOW: "text-severity-low border-severity-low/40 bg-severity-low/10",
};

export function SeverityBadge({ severity, score, size = "md" }: SeverityBadgeProps) {
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";

  if (!severity) {
    return (
      <span
        className={clsx(
          "rounded border px-2 py-0.5 font-mono uppercase tracking-wider",
          size === "sm" ? "text-[10px]" : "text-xs",
          isCrt
            ? "text-crt-text-dim border-crt-text-dim/40"
            : "text-corp-text-dim border-slate-200 bg-slate-50"
        )}
      >
        N/A
      </span>
    );
  }

  return (
    <span
      className={clsx(
        "rounded border px-2 py-0.5 font-mono font-bold uppercase tracking-wider",
        size === "sm" ? "text-[10px]" : "text-xs",
        isCrt
          ? SEVERITY_STYLES[severity]
          : "text-corp-text border-slate-200 bg-slate-50"
      )}
    >
      {severity}
      {score !== null && score !== undefined && (
        <span className="ml-1.5 opacity-70">{score.toFixed(1)}</span>
      )}
    </span>
  );
}
