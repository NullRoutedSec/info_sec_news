"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { formatDistanceToNow } from "date-fns";
import { clsx } from "clsx";
import type { Cve } from "@/types/cve";
import { SeverityBadge } from "./SeverityBadge";
import { sanitizeHttpUrl } from "@/lib/safe-url";

interface CveCardProps {
  cve: Cve;
}

export function CveCard({ cve }: CveCardProps) {
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";

  const publishedAgo = cve.published_date
    ? formatDistanceToNow(new Date(cve.published_date), { addSuffix: true })
    : "unknown";

  const dueDateText = cve.kev_due_date
    ? new Date(cve.kev_due_date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div
      className={clsx(
        "rounded-lg border p-4 transition-all",
        isCrt
          ? cve.is_kev
            ? "border-severity-critical/40 bg-severity-critical/5"
            : "border-crt-border bg-crt-panel/40"
          : cve.is_kev
            ? "border-orange-300 bg-orange-50"
            : "border-corp-border bg-corp-surface",
      )}
    >
      {/* KEV Banner */}
      {cve.is_kev && (
        <div
          className={clsx(
            "mb-3 flex items-center gap-2 -mt-1",
            isCrt ? "text-severity-critical" : "text-orange-700"
          )}
        >
          <span
            className={clsx(
              "h-2 w-2 rounded-full",
              isCrt ? "bg-severity-critical animate-blink" : "bg-orange-500"
            )}
          />
          <span className="text-xs font-mono font-bold uppercase tracking-widest">
            {isCrt ? "[ ACTIVELY EXPLOITED — CISA KEV ]" : "Actively Exploited (CISA KEV)"}
          </span>
        </div>
      )}

      {/* CVE ID + Severity */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <a
            href={`https://nvd.nist.gov/vuln/detail/${cve.cve_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className={clsx(
              "inline-flex items-center gap-1 text-base font-bold tracking-wide transition-colors group",
              isCrt
                ? "text-terminal-green text-glow-green font-mono hover:text-terminal-cyan"
                : "text-corp-text hover:text-blue-700"
            )}
            title="View on NVD"
          >
            {cve.cve_id}
            <span
              className={clsx(
                "text-xs opacity-0 group-hover:opacity-70 transition-opacity",
                isCrt ? "text-terminal-cyan" : "text-blue-600"
              )}
            >
              ↗
            </span>
          </a>
          {(cve.vendor || cve.product) && (
            <p
              className={clsx(
                "text-xs mt-0.5",
                isCrt ? "text-crt-text-dim font-mono" : "text-corp-text-dim"
              )}
            >
              {[cve.vendor, cve.product].filter(Boolean).join(" / ")}
            </p>
          )}
        </div>
        <SeverityBadge severity={cve.severity} score={cve.cvss_score} />
      </div>

      {/* Description */}
      {cve.description && (
        <p
          className={clsx(
            "text-sm leading-relaxed mb-3 line-clamp-3",
            isCrt ? "text-crt-text/90 font-mono" : "text-corp-text"
          )}
        >
          {cve.description}
        </p>
      )}

      {/* KEV Action */}
      {cve.is_kev && cve.kev_action && (
        <div
          className={clsx(
            "rounded border-l-2 pl-3 py-1 mb-3 text-xs",
            isCrt
              ? "border-severity-critical/60 bg-severity-critical/5 text-crt-text/90 font-mono"
              : "border-orange-400 bg-orange-50 text-orange-900"
          )}
        >
          <span className="font-bold">REQUIRED ACTION:</span> {cve.kev_action}
        </div>
      )}

      {/* Footer: dates + refs */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className={isCrt ? "text-crt-text-dim font-mono" : "text-corp-text-dim"}>
          Published {publishedAgo}
        </span>
        {dueDateText && (
          <span
            className={clsx(
              "font-mono font-bold",
              isCrt ? "text-severity-high" : "text-orange-700"
            )}
          >
            ⚠ Patch by {dueDateText}
          </span>
        )}
        {cve.refs && cve.refs.length > 0 && sanitizeHttpUrl(cve.refs[0]) && (
          <a
            href={sanitizeHttpUrl(cve.refs[0])!}
            target="_blank"
            rel="noopener noreferrer"
            className={clsx(
              "underline transition-colors",
              isCrt
                ? "text-terminal-cyan hover:text-terminal-green font-mono"
                : "text-blue-600 hover:text-blue-800"
            )}
          >
            references →
          </a>
        )}
      </div>
    </div>
  );
}
