"use client";

import { useMemo, useState, useEffect } from "react";
import { useTheme } from "@/providers/ThemeProvider";
import { clsx } from "clsx";
import dynamic from "next/dynamic";
import type { Article } from "@/types/article";
import { ArticleCard } from "./ArticleCard";
import { SourceFilter } from "./SourceFilter";
import { CategoryFilter } from "./CategoryFilter";
import { SortControl, type SortOption } from "./SortControl";
import { Pagination } from "./Pagination";
import { groupArticlesByTime, BUCKET_LABELS } from "@/lib/utils";

// Dynamic import — D3 + topojson are heavy, only render client-side
const WorldThreatMap = dynamic(
  () => import("@/components/viz/WorldThreatMap").then((m) => m.WorldThreatMap),
  { ssr: false }
);

import type { ThreatBlip } from "@/components/viz/WorldThreatMap";

interface FeedPageProps {
  articles: Article[];
  blips?: ThreatBlip[];
}

const PAGE_SIZE = 20;

export function FeedPage({ articles, blips = [] }: FeedPageProps) {
  const [activeSource, setActiveSource] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [page, setPage] = useState(1);
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";

  const filtered = useMemo(() => {
    let result = articles;
    if (activeSource) result = result.filter((a) => a.source === activeSource);
    if (activeCategory)
      result = result.filter((a) => a.category === activeCategory);

    if (sortBy === "threat") {
      result = [...result].sort(
        (a, b) => (b.threat_score ?? 0) - (a.threat_score ?? 0)
      );
    } else if (sortBy === "relevance") {
      result = [...result].sort(
        (a, b) => (b.relevance_score ?? 0) - (a.relevance_score ?? 0)
      );
    }

    return result;
  }, [articles, activeSource, activeCategory, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE;
  const pageArticles = filtered.slice(start, start + PAGE_SIZE);

  // Only group by time when sorting by newest — otherwise sort order matters more
  const grouped = useMemo(
    () =>
      sortBy === "newest"
        ? groupArticlesByTime(pageArticles)
        : [{ bucket: "all" as const, articles: pageArticles }],
    [pageArticles, sortBy]
  );

  useEffect(() => {
    setPage(1);
  }, [activeSource, activeCategory, sortBy]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-baseline justify-between gap-4 mb-1">
          <h1
            className={clsx(
              "text-2xl font-bold tracking-tight",
              isCrt ? "text-terminal-green text-glow-green font-mono" : "text-corp-text"
            )}
          >
            {isCrt && <span className="text-terminal-green-dim mr-2">&gt;</span>}
            {isCrt ? "live_feed" : "Live Feed"}
            {isCrt && (
              <span className="inline-block w-2.5 h-6 ml-1.5 bg-terminal-green align-middle animate-blink" />
            )}
          </h1>
          <span
            className={clsx(
              "text-xs",
              isCrt ? "text-crt-text-dim font-mono" : "text-corp-text-dim"
            )}
          >
            {filtered.length} {filtered.length === 1 ? "article" : "articles"}
          </span>
        </div>
        <p
          className={clsx(
            "text-sm",
            isCrt ? "text-crt-text-dim font-mono" : "text-corp-text-dim"
          )}
        >
          {isCrt
            ? "// real-time cybersecurity intelligence"
            : "Real-time cybersecurity intelligence"}
        </p>
      </div>

      {/* Global Threat Map */}
      {blips.length > 0 && (
        <div className="mb-8">
          <WorldThreatMap blips={blips} />
        </div>
      )}

      {/* Filters & Sort */}
      <div className="mb-8 space-y-3">
        <SourceFilter
          activeSource={activeSource}
          onSourceChange={setActiveSource}
        />
        <CategoryFilter
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />
        <div className="flex justify-end pt-1">
          <SortControl activeSort={sortBy} onSortChange={setSortBy} />
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <EmptyState isCrt={isCrt} />
      ) : (
        <>
          <div className="space-y-10">
            {grouped.map(({ bucket, articles: bucketArticles }) => (
              <section key={bucket}>
                {bucket !== "all" && (
                  <h2
                    className={clsx(
                      "mb-2 text-xs font-bold uppercase tracking-widest",
                      isCrt
                        ? "text-terminal-green/70 font-mono"
                        : "text-corp-text-dim"
                    )}
                  >
                    {isCrt ? `── ${BUCKET_LABELS[bucket]} ──` : BUCKET_LABELS[bucket]}
                  </h2>
                )}
                <div
                  className={clsx(
                    "divide-y",
                    isCrt ? "divide-crt-border/40" : "divide-slate-200"
                  )}
                >
                  {bucketArticles.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                  ))}
                </div>
              </section>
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

function EmptyState({ isCrt }: { isCrt: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <pre
        className={clsx(
          "text-sm mb-4",
          isCrt ? "text-terminal-green text-glow-green" : "text-corp-text-dim"
        )}
      >
        {isCrt
          ? `╔══════════════════════════════╗
║  NO INTEL AVAILABLE          ║
║  SCANNING FEEDS...           ║
╚══════════════════════════════╝`
          : "No articles found."}
      </pre>
      {isCrt && (
        <span className="text-terminal-green-dim text-sm font-mono">
          &gt; Awaiting data feed
          <span className="inline-block w-2 h-4 ml-1 bg-terminal-green align-middle animate-blink" />
        </span>
      )}
    </div>
  );
}
