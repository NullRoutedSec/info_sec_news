"use client";

import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import * as d3Geo from "d3-geo";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { useTheme } from "@/providers/ThemeProvider";
import { clsx } from "clsx";
import { getCountryCoords } from "@/lib/country-coords";
import { isSafeHttpUrl } from "@/lib/safe-url";

export interface ThreatBlip {
  id: string;
  title: string;
  url: string;
  country_code: string;
  country_name: string | null;
  threat_score: number;
  category: string | null;
  published_at: string | null;
}

interface WorldThreatMapProps {
  blips: ThreatBlip[];
  width?: number;
  height?: number;
}

export function WorldThreatMap({
  blips,
  width = 800,
  height = 420,
}: WorldThreatMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const sweepRef = useRef<SVGRectElement>(null);
  const { resolvedTheme } = useTheme();
  const isCrt = resolvedTheme === "dark";
  const [hovered, setHovered] = useState<ThreatBlip | null>(null);
  const [worldData, setWorldData] = useState<FeatureCollection<Geometry> | null>(
    null
  );

  // Load world topojson once
  useEffect(() => {
    let cancelled = false;
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")
      .then((r) => r.json())
      .then((topo) => {
        if (cancelled) return;
        const features = feature(
          topo,
          topo.objects.countries
        ) as unknown as FeatureCollection<Geometry>;
        setWorldData(features);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Continuous sweep animation
  useEffect(() => {
    if (!sweepRef.current) return;
    const sweep = d3.select(sweepRef.current);
    let x = -150;
    const interval = d3.interval(() => {
      x = (x + 4) % (width + 300);
      sweep.attr("x", x - 150);
    }, 30);
    return () => interval.stop();
  }, [width]);

  // Render the map and blips
  useEffect(() => {
    if (!svgRef.current || !worldData) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Equirectangular projection — clean, recognizable for global threat maps
    const projection = d3Geo
      .geoEquirectangular()
      .scale(width / (2.05 * Math.PI))
      .translate([width / 2, height / 2]);

    const path = d3Geo.geoPath().projection(projection);

    const colors = isCrt
      ? {
          land: "#0d1f0d",
          landStroke: "#00ff4130",
          ocean: "#000",
          grid: "#00ff4108",
        }
      : {
          land: "#e2e8f0",
          landStroke: "#cbd5e1",
          ocean: "#f1f5f9",
          grid: "transparent",
        };

    // Ocean background
    svg
      .append("rect")
      .attr("width", width)
      .attr("height", height)
      .attr("fill", colors.ocean);

    // Latitude/longitude graticule (subtle grid)
    if (isCrt) {
      const graticule = d3Geo.geoGraticule().step([20, 20]);
      svg
        .append("path")
        .datum(graticule())
        .attr("d", path)
        .attr("fill", "none")
        .attr("stroke", colors.grid)
        .attr("stroke-width", 0.5);
    }

    // Countries
    svg
      .append("g")
      .selectAll("path")
      .data(worldData.features)
      .join("path")
      .attr("d", (d) => path(d as Feature<Geometry>) || "")
      .attr("fill", colors.land)
      .attr("stroke", colors.landStroke)
      .attr("stroke-width", 0.5);

    // Blip layer
    const blipLayer = svg.append("g");

    blips.forEach((blip, i) => {
      const coords = getCountryCoords(blip.country_code);
      if (!coords) return;

      const projected = projection(coords);
      if (!projected) return;
      const [x, y] = projected;

      // Severity color
      const severityColor =
        blip.threat_score >= 80
          ? "#ff8c00"
          : blip.threat_score >= 50
            ? "#ffb000"
            : blip.threat_score >= 20
              ? "#ffe600"
              : "#00ff41";

      const blipColor = isCrt ? severityColor : "#3b82f6";

      const group = blipLayer
        .append("g")
        .attr("transform", `translate(${x},${y})`)
        .style("cursor", "pointer");

      // Outer pulse ring (animated)
      const pulse = group
        .append("circle")
        .attr("r", 4)
        .attr("fill", "none")
        .attr("stroke", blipColor)
        .attr("stroke-width", 1.5)
        .attr("opacity", 0.8);

      const animate = () => {
        pulse
          .attr("r", 4)
          .attr("opacity", 0.8)
          .transition()
          .duration(2000)
          .delay((i * 200) % 2000)
          .ease(d3.easeQuadOut)
          .attr("r", 18)
          .attr("opacity", 0)
          .on("end", animate);
      };
      animate();

      // Inner solid dot
      group
        .append("circle")
        .attr("r", blip.threat_score >= 50 ? 4 : 3)
        .attr("fill", blipColor)
        .attr(
          "filter",
          isCrt
            ? `drop-shadow(0 0 6px ${blipColor})`
            : "none"
        );

      // Hover area (larger for easier targeting)
      group
        .append("circle")
        .attr("r", 12)
        .attr("fill", "transparent")
        .on("mouseenter", () => setHovered(blip))
        .on("mouseleave", () => setHovered(null))
        .on("click", () => {
          // Defense in depth: even though URLs are sanitized at ingest,
          // never hand window.open anything that isn't a vetted http(s) URL.
          if (!isSafeHttpUrl(blip.url)) return;
          window.open(blip.url, "_blank", "noopener,noreferrer");
        });
    });
  }, [worldData, blips, width, height, isCrt]);

  const blipsWithCoords = blips.filter((b) => getCountryCoords(b.country_code));

  return (
    <div
      className={clsx(
        "rounded-lg border overflow-hidden relative",
        isCrt
          ? "border-crt-border bg-crt-panel/40 crt-panel-glow"
          : "border-corp-border bg-corp-surface shadow-sm"
      )}
    >
      {/* Header */}
      <div
        className={clsx(
          "flex items-center justify-between px-4 py-2 border-b",
          isCrt ? "border-crt-border" : "border-corp-border"
        )}
      >
        <h2
          className={clsx(
            "text-sm font-bold uppercase tracking-widest",
            isCrt ? "text-terminal-green text-glow-green font-mono" : "text-corp-text"
          )}
        >
          {isCrt ? "── global_threat_map ──" : "Global Threat Map"}
        </h2>
        <div
          className={clsx(
            "flex items-center gap-2 text-xs font-mono",
            isCrt ? "text-terminal-amber" : "text-corp-text-dim"
          )}
        >
          <span
            className={clsx(
              "h-2 w-2 rounded-full",
              isCrt ? "bg-terminal-amber animate-blink" : "bg-amber-500"
            )}
          />
          {blipsWithCoords.length} ACTIVE
        </div>
      </div>

      {/* Map SVG */}
      <div className="relative" style={{ width: "100%", aspectRatio: width / height }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        />

        {/* Sweeping radar overlay */}
        {isCrt && (
          <svg
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <defs>
              <linearGradient id="sweep-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00ff41" stopOpacity="0" />
                <stop offset="50%" stopColor="#00ff41" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#00ff41" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect
              ref={sweepRef}
              x="-150"
              y="0"
              width="300"
              height={height}
              fill="url(#sweep-gradient)"
            />
          </svg>
        )}

        {/* Hover tooltip */}
        {hovered && (
          <div
            className={clsx(
              "absolute top-2 left-2 max-w-xs rounded border px-3 py-2 text-xs pointer-events-none z-10",
              isCrt
                ? "border-terminal-green/40 bg-crt-black/90 text-terminal-green font-mono"
                : "border-corp-border bg-white text-corp-text shadow-lg"
            )}
          >
            <div className="text-[10px] uppercase opacity-70 mb-0.5">
              {hovered.country_name || hovered.country_code} · threat:{" "}
              {hovered.threat_score}
            </div>
            <div className="font-bold leading-snug">{hovered.title}</div>
            <div
              className={clsx(
                "text-[10px] mt-1 opacity-60",
                isCrt && "text-terminal-cyan"
              )}
            >
              click to read →
            </div>
          </div>
        )}
      </div>

      {/* Footer legend */}
      <div
        className={clsx(
          "px-4 py-2 border-t flex items-center justify-between text-[10px] font-mono uppercase tracking-widest",
          isCrt
            ? "border-crt-border text-crt-text-dim"
            : "border-corp-border text-corp-text-dim"
        )}
      >
        <span>{isCrt ? "// 7-day intel · click blip to read" : "7-day · click to read"}</span>
        <div className="flex items-center gap-3">
          <Legend color="#ff8c00" label="CRIT" />
          <Legend color="#ffb000" label="HIGH" />
          <Legend color="#ffe600" label="MED" />
          <Legend color="#00ff41" label="LOW" />
        </div>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: color, boxShadow: `0 0 4px ${color}` }}
      />
      {label}
    </span>
  );
}
