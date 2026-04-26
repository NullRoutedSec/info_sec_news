"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { clsx } from "clsx";

export type SortOption = "newest" | "threat" | "relevance";

interface SortControlProps {
  activeSort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

const SORT_OPTIONS: Array<{ id: SortOption; label: string }> = [
  { id: "newest", label: "Newest" },
  { id: "threat", label: "Threat" },
  { id: "relevance", label: "Relevance" },
];

export function SortControl({ activeSort, onSortChange }: SortControlProps) {
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";

  return (
    <div className="flex items-center gap-2">
      <span
        className={clsx(
          "text-xs font-mono",
          isCrt ? "text-crt-text-dim" : "text-corp-text-dim"
        )}
      >
        {isCrt ? "sort_by:" : "Sort:"}
      </span>
      <div className="flex gap-1">
        {SORT_OPTIONS.map((opt) => {
          const isActive = activeSort === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => onSortChange(opt.id)}
              className={clsx(
                "rounded px-2 py-0.5 text-xs font-mono transition-colors",
                isCrt
                  ? isActive
                    ? "text-terminal-cyan text-glow-green"
                    : "text-crt-text-dim hover:text-terminal-cyan"
                  : isActive
                    ? "text-corp-text font-semibold underline"
                    : "text-corp-text-dim hover:text-corp-text"
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
