"use client";

import { useTheme } from "@/providers/ThemeProvider";

export function ScanlineOverlay() {
  const { resolvedTheme } = useTheme();

  if (resolvedTheme !== "dark") return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[9999]"
      style={{
        background: `repeating-linear-gradient(
          0deg,
          transparent,
          transparent 2px,
          rgba(0, 0, 0, 0.06) 2px,
          rgba(0, 0, 0, 0.06) 4px
        )`,
      }}
      aria-hidden="true"
    />
  );
}
