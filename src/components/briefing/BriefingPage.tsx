"use client";

import { useTheme } from "@/providers/ThemeProvider";
import ReactMarkdown from "react-markdown";
import { clsx } from "clsx";

interface Briefing {
  id: string;
  date: string;
  content: string;
  generated_at: string;
}

interface BriefingPageProps {
  briefing: Briefing | null;
  archive: Briefing[];
}

export function BriefingPage({ briefing, archive }: BriefingPageProps) {
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";

  if (!briefing) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <pre
          className={clsx(
            "text-sm mb-4 inline-block",
            isCrt ? "text-terminal-amber text-glow-amber font-mono" : "text-corp-text-dim"
          )}
        >
          {isCrt
            ? `╔══════════════════════════════════╗
║  NO BRIEFING AVAILABLE           ║
║  AWAITING TODAY'S INTEL CYCLE    ║
╚══════════════════════════════════╝`
            : "No briefing available yet."}
        </pre>
        <p
          className={clsx(
            "mt-4 text-sm",
            isCrt ? "text-crt-text-dim font-mono" : "text-corp-text-dim"
          )}
        >
          {isCrt
            ? "// briefings generate daily once enriched intel is available"
            : "Briefings generate daily once enriched articles are available."}
        </p>
      </main>
    );
  }

  const formattedDate = new Date(briefing.date + "T00:00:00").toLocaleDateString(
    "en-US",
    { weekday: "long", year: "numeric", month: "long", day: "numeric" }
  );

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      {/* Classified-style header */}
      <div
        className={clsx(
          "mb-6 rounded-lg border p-6",
          isCrt
            ? "border-crt-border bg-crt-panel/40 crt-panel-glow"
            : "border-corp-border bg-corp-surface shadow-sm"
        )}
      >
        <div className="flex items-center justify-between mb-3 text-xs font-mono uppercase tracking-widest">
          <span
            className={isCrt ? "text-terminal-amber" : "text-corp-text-dim"}
          >
            {isCrt ? "[ TOP SECRET // CYBER ]" : "Intelligence Briefing"}
          </span>
          <span
            className={isCrt ? "text-crt-text-dim" : "text-corp-text-dim"}
          >
            {formattedDate}
          </span>
        </div>

        <h1
          className={clsx(
            "text-2xl font-bold tracking-tight",
            isCrt ? "text-terminal-green text-glow-green font-mono" : "text-corp-text"
          )}
        >
          {isCrt && <span className="text-terminal-green-dim mr-2">&gt;</span>}
          {isCrt ? "daily_intel_briefing" : "Daily Intelligence Briefing"}
          {isCrt && (
            <span className="inline-block w-2.5 h-6 ml-1.5 bg-terminal-green align-middle animate-blink" />
          )}
        </h1>
      </div>

      {/* Briefing content */}
      <article
        className={clsx(
          "rounded-lg border p-6",
          isCrt
            ? "border-crt-border bg-crt-panel/20"
            : "border-corp-border bg-corp-surface shadow-sm"
        )}
      >
        <div
          className={clsx(
            "prose prose-sm max-w-none",
            isCrt ? "briefing-crt" : "prose-slate"
          )}
        >
          <ReactMarkdown>{briefing.content}</ReactMarkdown>
        </div>
      </article>

      {/* Archive */}
      {archive.length > 0 && (
        <div className="mt-8">
          <h2
            className={clsx(
              "text-xs font-bold uppercase tracking-widest mb-3",
              isCrt ? "text-terminal-green/70 font-mono" : "text-corp-text-dim"
            )}
          >
            {isCrt ? "── archive ──" : "Archive"}
          </h2>
          <div className="space-y-1">
            {archive.map((b) => (
              <div
                key={b.id}
                className={clsx(
                  "flex items-center justify-between py-2 px-3 rounded text-sm",
                  isCrt
                    ? "text-crt-text-dim font-mono hover:bg-crt-panel/40"
                    : "text-corp-text-dim hover:bg-slate-50"
                )}
              >
                <span>
                  {new Date(b.date + "T00:00:00").toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <span className="text-xs opacity-60">
                  {b.content.length.toLocaleString()} chars
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <style jsx global>{`
        .briefing-crt h2 {
          color: #00ff41 !important;
          text-shadow: 0 0 5px #00ff41, 0 0 10px #00ff4180;
          font-family: var(--font-mono);
          font-size: 1.1rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          border-bottom: 1px dashed rgba(0, 255, 65, 0.3);
          padding-bottom: 0.4rem;
          margin-top: 2rem;
          margin-bottom: 1rem;
        }
        .briefing-crt h3 {
          color: #ffb000 !important;
          font-family: var(--font-mono);
          font-size: 1rem;
          margin-top: 1.5rem;
        }
        .briefing-crt p,
        .briefing-crt li {
          color: #c9d1d9 !important;
          font-family: var(--font-mono);
          line-height: 1.7;
        }
        .briefing-crt strong {
          color: #00ff41 !important;
        }
        .briefing-crt a {
          color: #00e5ff !important;
        }
      `}</style>
    </main>
  );
}
