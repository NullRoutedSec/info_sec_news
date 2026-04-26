"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { clsx } from "clsx";

interface CategoryFilterProps {
  activeCategory: string | null;
  onCategoryChange: (category: string | null) => void;
}

const CATEGORIES = [
  { id: null, label: "ALL" },
  { id: "malware", label: "Malware" },
  { id: "vulnerability", label: "Vuln" },
  { id: "apt", label: "APT" },
  { id: "data-breach", label: "Breach" },
  { id: "policy", label: "Policy" },
  { id: "tools", label: "Tools" },
  { id: "other", label: "Other" },
];

export function CategoryFilter({
  activeCategory,
  onCategoryChange,
}: CategoryFilterProps) {
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";

  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((cat) => {
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id ?? "all"}
            onClick={() => onCategoryChange(cat.id)}
            className={clsx(
              "rounded border px-3 py-1 text-xs font-mono tracking-wide transition-all",
              isCrt
                ? isActive
                  ? "border-terminal-amber bg-terminal-amber/10 text-terminal-amber"
                  : "border-crt-border text-crt-text-dim hover:border-terminal-amber/30 hover:text-terminal-amber"
                : isActive
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-corp-border text-corp-text-dim hover:border-slate-400"
            )}
          >
            {isCrt ? `[${cat.label}]` : cat.label}
          </button>
        );
      })}
    </div>
  );
}
