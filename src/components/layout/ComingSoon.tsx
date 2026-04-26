"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { clsx } from "clsx";

interface ComingSoonProps {
  module: string;
  description: string;
  phase: string;
  features: string[];
}

export function ComingSoon({ module, description, phase, features }: ComingSoonProps) {
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";

  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <div
        className={clsx(
          "rounded-lg border p-8",
          isCrt
            ? "border-crt-border bg-crt-panel/40 crt-panel-glow"
            : "border-corp-border bg-corp-surface shadow-sm"
        )}
      >
        {/* Status indicator */}
        <div className="flex items-center gap-2 mb-4">
          <span
            className={clsx(
              "h-2 w-2 rounded-full",
              isCrt ? "bg-terminal-amber animate-blink" : "bg-amber-500"
            )}
          />
          <span
            className={clsx(
              "text-xs font-mono uppercase tracking-widest",
              isCrt ? "text-terminal-amber" : "text-amber-700"
            )}
          >
            {isCrt ? "[ MODULE OFFLINE ]" : "Module Offline"}
          </span>
        </div>

        {/* Title */}
        <h1
          className={clsx(
            "text-3xl font-bold tracking-tight mb-2",
            isCrt
              ? "text-terminal-green text-glow-green font-mono"
              : "text-corp-text"
          )}
        >
          {isCrt && <span className="text-terminal-green-dim mr-2">&gt;</span>}
          {module}
          {isCrt && (
            <span className="inline-block w-2.5 h-7 ml-1.5 bg-terminal-green align-middle animate-blink" />
          )}
        </h1>

        <p
          className={clsx(
            "text-sm mb-8",
            isCrt ? "text-crt-text-dim font-mono" : "text-corp-text-dim"
          )}
        >
          {isCrt ? `// ${description}` : description}
        </p>

        {/* Phase tag */}
        <div
          className={clsx(
            "inline-block rounded border px-3 py-1 text-xs font-mono mb-6",
            isCrt
              ? "border-terminal-cyan/40 text-terminal-cyan"
              : "border-blue-200 text-blue-700"
          )}
        >
          {isCrt ? `[ SCHEDULED: ${phase} ]` : `Scheduled: ${phase}`}
        </div>

        {/* Features list */}
        <div>
          <h2
            className={clsx(
              "text-xs font-bold uppercase tracking-widest mb-3",
              isCrt ? "text-terminal-green-dim font-mono" : "text-corp-text-dim"
            )}
          >
            {isCrt ? "── planned capabilities ──" : "Planned Capabilities"}
          </h2>
          <ul className="space-y-2">
            {features.map((feature, i) => (
              <li
                key={i}
                className={clsx(
                  "text-sm flex items-start gap-2",
                  isCrt ? "text-crt-text font-mono" : "text-corp-text"
                )}
              >
                <span
                  className={clsx(
                    "flex-shrink-0 mt-0.5",
                    isCrt ? "text-terminal-green-dim" : "text-corp-text-dim"
                  )}
                >
                  {isCrt ? "[*]" : "•"}
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer status */}
        <div
          className={clsx(
            "mt-8 pt-6 border-t text-xs",
            isCrt ? "border-crt-border text-crt-text-dim font-mono" : "border-slate-200 text-corp-text-dim"
          )}
        >
          {isCrt ? "> awaiting deployment" : "Awaiting deployment"}
          {isCrt && (
            <span className="inline-block w-1.5 h-3 ml-1 bg-terminal-green align-middle animate-blink" />
          )}
        </div>
      </div>
    </main>
  );
}
