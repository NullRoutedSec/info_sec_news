"use client";

import { useMemo, useState, useEffect } from "react";
import { useTheme } from "@/providers/ThemeProvider";
import { clsx } from "clsx";
import type { Cve, CveSeverity } from "@/types/cve";
import { CveCard } from "./CveCard";
import { Pagination } from "@/components/feed/Pagination";

interface CvePageProps {
  cves: Cve[];
}

type SeverityFilter = "all" | CveSeverity;
type KevFilter = "all" | "kev";

const SEVERITY_FILTERS: Array<{ id: SeverityFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "CRITICAL", label: "Critical" },
  { id: "HIGH", label: "High" },
  { id: "MEDIUM", label: "Medium" },
  { id: "LOW", label: "Low" },
];

const PAGE_SIZE = 20;

export function CvePage({ cves }: CvePageProps) {
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [kevFilter, setKevFilter] = useState<KevFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return cves.filter((cve) => {
      if (severityFilter !== "all" && cve.severity !== severityFilter) return false;
      if (kevFilter === "kev" && !cve.is_kev) return false;
      if (search) {
        const q = search.toLowerCase();
        const haystack = [
          cve.cve_id,
          cve.vendor,
          cve.product,
          cve.description,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [cves, severityFilter, kevFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE;
  const pageCves = filtered.slice(start, start + PAGE_SIZE);

  // Reset to page 1 when filters/search change
  useEffect(() => {
    setPage(1);
  }, [severityFilter, kevFilter, search]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const kevCount = cves.filter((c) => c.is_kev).length;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1
          className={clsx(
            "text-2xl font-bold tracking-tight mb-1",
            isCrt ? "text-terminal-green text-glow-green font-mono" : "text-corp-text"
          )}
        >
          {isCrt && <span className="text-terminal-green-dim mr-2">&gt;</span>}
          {isCrt ? "cve_spotlight" : "CVE Spotlight"}
          {isCrt && (
            <span className="inline-block w-2.5 h-6 ml-1.5 bg-terminal-green align-middle animate-blink" />
          )}
        </h1>
        <p
          className={clsx(
            "text-sm",
            isCrt ? "text-crt-text-dim font-mono" : "text-corp-text-dim"
          )}
        >
          {isCrt
            ? `// ${cves.length} CVEs tracked · ${kevCount} actively exploited`
            : `${cves.length} CVEs tracked · ${kevCount} actively exploited`}
        </p>
      </div>

      {/* Filters */}
      <div className="mb-6 space-y-3">
        {/* Search */}
        <input
          type="text"
          placeholder={isCrt ? "search cves, vendor, product..." : "Search CVEs, vendor, product..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={clsx(
            "w-full rounded border px-3 py-2 text-sm transition-colors outline-none",
            isCrt
              ? "border-crt-border bg-crt-panel/40 text-crt-text font-mono placeholder:text-crt-text-dim/60 focus:border-terminal-green/50"
              : "border-corp-border bg-white text-corp-text focus:border-slate-400"
          )}
        />

        {/* Severity + KEV filters */}
        <div className="flex flex-wrap gap-2">
          {SEVERITY_FILTERS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setSeverityFilter(opt.id)}
              className={clsx(
                "rounded border px-3 py-1 text-xs font-mono tracking-wide transition-all",
                isCrt
                  ? severityFilter === opt.id
                    ? "border-terminal-green bg-terminal-green/10 text-terminal-green text-glow-green"
                    : "border-crt-border text-crt-text-dim hover:border-terminal-green/30 hover:text-terminal-green"
                  : severityFilter === opt.id
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-corp-border text-corp-text-dim hover:border-slate-400"
              )}
            >
              {isCrt ? `[${opt.label}]` : opt.label}
            </button>
          ))}
          <button
            onClick={() => setKevFilter(kevFilter === "kev" ? "all" : "kev")}
            className={clsx(
              "rounded border px-3 py-1 text-xs font-mono tracking-wide transition-all",
              isCrt
                ? kevFilter === "kev"
                  ? "border-severity-critical bg-severity-critical/10 text-severity-critical"
                  : "border-crt-border text-crt-text-dim hover:border-severity-critical/30 hover:text-severity-critical"
                : kevFilter === "kev"
                  ? "border-orange-600 bg-orange-600 text-white"
                  : "border-corp-border text-corp-text-dim hover:border-orange-400"
            )}
          >
            {isCrt ? "[KEV ONLY]" : "KEV Only"}
          </button>
        </div>
      </div>

      {/* CVE List */}
      {filtered.length === 0 ? (
        <div
          className={clsx(
            "py-16 text-center text-sm",
            isCrt ? "text-crt-text-dim font-mono" : "text-corp-text-dim"
          )}
        >
          {cves.length === 0
            ? isCrt
              ? "// no cves ingested yet — run /api/cve to populate"
              : "No CVEs ingested yet."
            : isCrt
              ? "// no matches for current filters"
              : "No matches for current filters."}
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {pageCves.map((cve) => (
              <CveCard key={cve.id} cve={cve} />
            ))}
          </div>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </main>
  );
}
