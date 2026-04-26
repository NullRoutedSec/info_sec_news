"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { clsx } from "clsx";

interface GlitchTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "span";
  className?: string;
}

export function GlitchText({ text, as: Tag = "h1", className }: GlitchTextProps) {
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";

  return (
    <Tag
      className={clsx(
        "relative inline-block font-mono font-bold",
        isCrt && "text-terminal-green text-glow-green",
        !isCrt && "text-corp-text",
        className
      )}
      data-text={text}
    >
      {isCrt && (
        <>
          <span
            className="absolute top-0 left-[2px] w-full h-full opacity-70"
            style={{
              color: "#00e5ff",
              clipPath: "inset(0 0 65% 0)",
              animation: "glitch 2.5s infinite linear",
            }}
            aria-hidden="true"
          >
            {text}
          </span>
          <span
            className="absolute top-0 left-[-2px] w-full h-full opacity-70"
            style={{
              color: "#ffb000",
              clipPath: "inset(35% 0 0 0)",
              animation: "glitch 2.5s infinite linear reverse",
            }}
            aria-hidden="true"
          >
            {text}
          </span>
        </>
      )}
      {text}
    </Tag>
  );
}
