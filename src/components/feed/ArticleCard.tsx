"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { formatDistanceToNow } from "date-fns";
import { clsx } from "clsx";
import type { Article } from "@/types/article";
import { getSeverity, getSeverityColor } from "@/types/article";
import { SOURCE_COLORS } from "@/lib/feeds/sources";
import { sanitizeHttpUrl } from "@/lib/safe-url";

interface ArticleCardProps {
  article: Article;
}

const SOURCE_LABELS: Record<string, string> = {
  krebs: "KREBS",
  bleeping: "BLEEPING",
  hackernews: "THN",
  darkreading: "DARK_READ",
  reddit_netsec: "R/NETSEC",
  reddit_cybersecurity: "R/CYBERSEC",
};

const CATEGORY_COLORS: Record<string, string> = {
  malware: "text-cat-malware border-cat-malware/40",
  vulnerability: "text-cat-vulnerability border-cat-vulnerability/40",
  apt: "text-cat-apt border-cat-apt/40",
  "data-breach": "text-cat-data-breach border-cat-data-breach/40",
  policy: "text-cat-policy border-cat-policy/40",
  tools: "text-cat-tools border-cat-tools/40",
  other: "text-crt-text-dim border-crt-text-dim/40",
};

export function ArticleCard({ article }: ArticleCardProps) {
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";

  const severity = getSeverity(article.threat_score);
  const severityColor = getSeverityColor(severity);
  const sourceColor = SOURCE_COLORS[article.source] || "text-crt-text-dim";
  const sourceLabel = SOURCE_LABELS[article.source] || article.source.toUpperCase();

  const timeAgo = article.published_at
    ? formatDistanceToNow(new Date(article.published_at), { addSuffix: true })
    : "unknown";

  const safeUrl = sanitizeHttpUrl(article.url);
  if (!safeUrl) return null;

  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={clsx(
        "group block py-5 transition-colors",
        isCrt ? "hover:bg-crt-panel/40 px-3 -mx-3 rounded" : "hover:bg-slate-50 px-3 -mx-3 rounded"
      )}
    >
      {/* Meta row */}
      <div className="flex items-center gap-2 mb-2 text-xs">
        <span
          className={clsx(
            "font-mono font-bold tracking-wider",
            isCrt ? sourceColor : "text-corp-text-dim"
          )}
        >
          {isCrt ? `[${sourceLabel}]` : sourceLabel}
        </span>

        {article.category && (
          <span
            className={clsx(
              "rounded border px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wider",
              isCrt
                ? CATEGORY_COLORS[article.category] || CATEGORY_COLORS.other
                : "bg-slate-100 text-slate-600 border-slate-200"
            )}
          >
            {article.category}
          </span>
        )}

        <span className={isCrt ? "text-crt-text-dim/40" : "text-corp-text-dim/40"}>·</span>
        <span
          className={clsx(
            "font-mono",
            isCrt ? "text-crt-text-dim" : "text-corp-text-dim"
          )}
        >
          {timeAgo}
        </span>
      </div>

      {/* Title */}
      <h3
        className={clsx(
          "text-[15px] font-semibold leading-snug mb-1.5 transition-colors",
          isCrt
            ? "text-crt-text group-hover:text-terminal-green group-hover:text-glow-green font-mono"
            : "text-corp-text group-hover:text-slate-900"
        )}
      >
        {isCrt && (
          <span className="text-terminal-green-dim opacity-0 group-hover:opacity-100 transition-opacity mr-1.5">
            &gt;
          </span>
        )}
        {article.title}
        {isCrt && (
          <span className="inline-block w-1.5 h-3.5 ml-1 bg-terminal-green align-middle opacity-0 group-hover:opacity-100 group-hover:animate-blink transition-opacity" />
        )}
      </h3>

      {/* Snippet */}
      {article.content_snippet && (
        <p
          className={clsx(
            "text-sm leading-relaxed line-clamp-2",
            isCrt ? "text-crt-text-dim/80 font-mono" : "text-corp-text-dim"
          )}
        >
          {article.content_snippet}
        </p>
      )}

      {/* Footer: Threat + AI indicators */}
      {(article.threat_score !== null || article.ai_summary) && (
        <div className="flex items-center gap-3 mt-2.5">
          {article.threat_score !== null && (
            <div className="flex items-center gap-1.5">
              <div
                className={clsx(
                  "h-2 w-2 rounded-full",
                  severity === "critical" && "bg-severity-critical animate-blink",
                  severity === "high" && "bg-severity-high",
                  severity === "medium" && "bg-severity-medium",
                  severity === "low" && "bg-severity-low"
                )}
              />
              <span
                className={clsx(
                  "text-xs font-mono font-bold",
                  isCrt ? severityColor : "text-corp-text-dim"
                )}
              >
                THREAT: {article.threat_score}
              </span>
            </div>
          )}

          {article.ai_summary && (
            <span
              className={clsx(
                "text-[10px] font-mono uppercase tracking-wider",
                isCrt ? "text-terminal-cyan" : "text-blue-500"
              )}
            >
              [AI ANALYSIS]
            </span>
          )}
        </div>
      )}

      {/* AI summary preview */}
      {article.ai_summary && (
        <p
          className={clsx(
            "mt-2 text-sm leading-relaxed line-clamp-2 border-l-2 pl-3",
            isCrt
              ? "text-terminal-cyan/90 border-terminal-cyan/40 font-mono"
              : "text-blue-700 border-blue-200"
          )}
        >
          {article.ai_summary}
        </p>
      )}
    </a>
  );
}
