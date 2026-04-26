"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { clsx } from "clsx";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";

  if (totalPages <= 1) return null;

  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  return (
    <div className="flex items-center justify-between gap-4 pt-8 mt-4 border-t border-dashed border-current/10">
      <button
        onClick={() => canPrev && onPageChange(currentPage - 1)}
        disabled={!canPrev}
        className={clsx(
          "flex items-center gap-2 rounded px-3 py-1.5 text-sm font-medium transition-colors",
          isCrt ? "font-mono" : "",
          canPrev
            ? isCrt
              ? "text-terminal-green hover:bg-terminal-green/10"
              : "text-corp-text hover:bg-slate-100"
            : isCrt
              ? "text-crt-text-dim/40 cursor-not-allowed"
              : "text-corp-text-dim/40 cursor-not-allowed"
        )}
      >
        {isCrt ? "← prev" : "← Previous"}
      </button>

      <span
        className={clsx(
          "text-sm",
          isCrt ? "text-crt-text-dim font-mono" : "text-corp-text-dim"
        )}
      >
        {isCrt
          ? `[ page ${currentPage} / ${totalPages} ]`
          : `Page ${currentPage} of ${totalPages}`}
      </span>

      <button
        onClick={() => canNext && onPageChange(currentPage + 1)}
        disabled={!canNext}
        className={clsx(
          "flex items-center gap-2 rounded px-3 py-1.5 text-sm font-medium transition-colors",
          isCrt ? "font-mono" : "",
          canNext
            ? isCrt
              ? "text-terminal-green hover:bg-terminal-green/10"
              : "text-corp-text hover:bg-slate-100"
            : isCrt
              ? "text-crt-text-dim/40 cursor-not-allowed"
              : "text-corp-text-dim/40 cursor-not-allowed"
        )}
      >
        {isCrt ? "next →" : "Next →"}
      </button>
    </div>
  );
}
