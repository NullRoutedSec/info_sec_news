"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { clsx } from "clsx";
import { FEED_SOURCES } from "@/lib/feeds/sources";

interface SourceFilterProps {
  activeSource: string | null;
  onSourceChange: (source: string | null) => void;
}

const SOURCE_DISPLAY: Record<string, string> = {
  krebs: "Krebs",
  bleeping: "Bleeping",
  hackernews: "THN",
  darkreading: "DarkRead",
  reddit_netsec: "r/netsec",
  reddit_cybersecurity: "r/cybersec",
};

export function SourceFilter({ activeSource, onSourceChange }: SourceFilterProps) {
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";

  const sources = [
    { id: null, label: "ALL" },
    ...FEED_SOURCES.map((s) => ({
      id: s.id,
      label: SOURCE_DISPLAY[s.id] || s.name,
    })),
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {sources.map((source) => {
        const isActive = activeSource === source.id;
        return (
          <button
            key={source.id ?? "all"}
            onClick={() => onSourceChange(source.id)}
            className={clsx(
              "rounded border px-3 py-1 text-xs font-mono tracking-wide transition-all",
              isCrt
                ? isActive
                  ? "border-terminal-green bg-terminal-green/10 text-terminal-green text-glow-green"
                  : "border-crt-border text-crt-text-dim hover:border-terminal-green/30 hover:text-terminal-green"
                : isActive
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-corp-border text-corp-text-dim hover:border-slate-400"
            )}
          >
            {isCrt ? `[${source.label}]` : source.label}
          </button>
        );
      })}
    </div>
  );
}
