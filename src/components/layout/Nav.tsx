"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { GlitchText } from "@/components/crt/GlitchText";
import { usePathname } from "next/navigation";

export function Nav() {
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();

  const isCrt = resolvedTheme === "dark";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      className={
        isCrt
          ? "border-b border-crt-border bg-crt-dark/80 backdrop-blur-sm"
          : "border-b border-corp-border bg-corp-surface shadow-sm"
      }
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div
              className={
                isCrt
                  ? "flex h-8 w-8 items-center justify-center rounded border border-terminal-green/30 text-terminal-green text-sm font-mono"
                  : "flex h-8 w-8 items-center justify-center rounded bg-slate-900 text-white text-sm font-bold"
              }
            >
              {isCrt ? ">" : "IS"}
            </div>
            <GlitchText
              text="INFOSEC_NEWS"
              as="span"
              className="text-lg tracking-wider"
            />
          </div>

          {/* Nav Links */}
          <div className="hidden sm:flex items-center gap-6">
            <NavLink href="/" isCrt={isCrt} active={isActive("/")}>
              Feed
            </NavLink>
            <NavLink href="/cves" isCrt={isCrt} active={isActive("/cves")}>
              CVEs
            </NavLink>
            <NavLink href="/briefing" isCrt={isCrt} active={isActive("/briefing")}>
              Briefing
            </NavLink>
          </div>

          {/* Theme Toggle */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setTheme(isCrt ? "light" : "dark")}
              className={
                isCrt
                  ? "rounded border border-terminal-green/30 px-3 py-1 font-mono text-xs text-terminal-green hover:bg-terminal-green/10 transition-colors"
                  : "rounded border border-corp-border px-3 py-1 text-xs text-corp-text-dim hover:bg-slate-100 transition-colors"
              }
              aria-label="Toggle theme"
            >
              {isCrt ? "[ CORPORATE ]" : "[ HACKER ]"}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({
  href,
  isCrt,
  active,
  children,
}: {
  href: string;
  isCrt: boolean;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className={
        isCrt
          ? `font-mono text-sm tracking-wide transition-colors ${
              active
                ? "text-terminal-green text-glow-green"
                : "text-crt-text-dim hover:text-terminal-green"
            }`
          : `text-sm transition-colors ${
              active
                ? "text-corp-text font-semibold"
                : "text-corp-text-dim hover:text-corp-text"
            }`
      }
    >
      {isCrt ? `> ${children}` : children}
    </a>
  );
}
