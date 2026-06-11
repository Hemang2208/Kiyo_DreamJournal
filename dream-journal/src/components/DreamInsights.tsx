import React, { useEffect, useRef } from "react";
import type { DreamEntry, DreamType, MoodType } from "../types";
import { Moon, Eye, AlertOctagon, BarChart2, RefreshCw } from "lucide-react";
import { gsap } from "gsap";

interface DreamInsightsProps {
  dreams: DreamEntry[];
  theme: "light" | "dark";
}

export const DreamInsights: React.FC<DreamInsightsProps> = ({
  dreams,
  theme,
}) => {
  const chartRef = useRef<SVGSVGElement | null>(null);
  const ringRef = useRef<SVGSVGElement | null>(null);
  const cardsRef = useRef<HTMLDivElement | null>(null);

  // GSAP path drawing animation
  useEffect(() => {
    if (chartRef.current) {
      const linePath = chartRef.current.querySelector(".trend-path");
      const dataPoints = chartRef.current.querySelectorAll(".trend-point");

      if (linePath) {
        const length = (linePath as SVGPathElement).getTotalLength();
        gsap.killTweensOf([linePath, dataPoints]);

        // Draw line
        gsap.fromTo(
          linePath,
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration: 1.2, ease: "power2.out" },
        );

        // Scale up points
        gsap.fromTo(
          dataPoints,
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.4,
            delay: 0.6,
            stagger: 0.08,
            ease: "back.out(2)",
          },
        );
      }
    }
  }, [dreams]);

  // GSAP rings animation
  useEffect(() => {
    if (ringRef.current) {
      const rings = ringRef.current.querySelectorAll(".mood-ring");
      gsap.killTweensOf(rings);

      rings.forEach((ring) => {
        const circle = ring as SVGCircleElement;
        const radius = circle.r.baseVal.value;
        const circumference = 2 * Math.PI * radius;
        const targetPercent = parseFloat(
          circle.getAttribute("data-percent") || "0",
        );
        const offset = circumference - (targetPercent / 100) * circumference;

        gsap.fromTo(
          circle,
          { strokeDasharray: circumference, strokeDashoffset: circumference },
          { strokeDashoffset: offset, duration: 1.4, ease: "power3.out" },
        );
      });
    }
  }, [dreams]);

  // GSAP card staggers
  useEffect(() => {
    if (cardsRef.current) {
      const cards = cardsRef.current.querySelectorAll(".insight-card");
      gsap.fromTo(
        cards,
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" },
      );
    }
  }, []);

  if (dreams.length === 0) {
    return (
      <div className="bg-liquid-glass border border-theme-surface rounded-3xl p-12 text-center w-full max-w-5xl mx-auto shadow-liquid">
        <BarChart2 className="w-12 h-12 text-theme-icon-muted mx-auto mb-4 animate-[spin_16s_linear_infinite]" />
        <h3 className="text-xl font-serif font-black text-theme-secondary mb-2">
          No Insights Available
        </h3>
        <p className="text-sm text-theme-muted max-w-sm mx-auto">
          Start recording entries in your dream journal to unlock psychological
          statistics and pattern insights.
        </p>
      </div>
    );
  }

  // --- Calculations ---

  // 1. Dream Type Breakdown
  const totalCount = dreams.length;
  const typesBreakdown: Record<DreamType, number> = {
    normal: 0,
    lucid: 0,
    nightmare: 0,
    recurring: 0,
  };
  dreams.forEach((d) => {
    typesBreakdown[d.type] = (typesBreakdown[d.type] || 0) + 1;
  });

  // 2. Mood Stats
  const moodBreakdown: Record<MoodType, number> = {
    peaceful: 0,
    happy: 0,
    neutral: 0,
    chaotic: 0,
    anxious: 0,
  };
  dreams.forEach((d) => {
    moodBreakdown[d.mood] = (moodBreakdown[d.mood] || 0) + 1;
  });

  // 3. Theme Word Cloud
  const tagCounts: Record<string, number> = {};
  dreams.forEach((d) => {
    d.tags.forEach((tag) => {
      const norm = tag.toLowerCase().trim();
      tagCounts[norm] = (tagCounts[norm] || 0) + 1;
    });
  });
  const topTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  // 4. Lucidity Trend (Last 7 dreams, chronological order)
  const last7Dreams = [...dreams].slice(0, 7).reverse();

  // SVG Chart Configs
  const chartWidth = 500;
  const chartHeight = 160;
  const padding = { top: 25, right: 30, bottom: 25, left: 35 };

  // Calculate coordinates for Lucidity Trend Line
  const points = last7Dreams.map((d, index) => {
    const x =
      padding.left +
      (index * (chartWidth - padding.left - padding.right)) /
        Math.max(1, last7Dreams.length - 1);
    const y =
      chartHeight -
      padding.bottom -
      ((d.lucidity - 1) * (chartHeight - padding.top - padding.bottom)) / 4;
    return { x, y, title: d.title, lucidity: d.lucidity, date: d.date };
  });

  // SVG path generation
  let pathD = "";
  if (points.length > 0) {
    pathD =
      `M ${points[0].x} ${points[0].y} ` +
      points
        .slice(1)
        .map((p) => `L ${p.x} ${p.y}`)
        .join(" ");
  }

  // Ring gauge configs
  const moodRings = [
    {
      type: "peaceful",
      color: "stroke-indigo-500",
      fillBg: "rgba(99, 102, 241, 0.08)",
      radius: 55,
      emoji: "🌌",
    },
    {
      type: "happy",
      color: "stroke-amber-500",
      fillBg: "rgba(245, 158, 11, 0.08)",
      radius: 42,
      emoji: "🌟",
    },
    {
      type: "anxious",
      color: "stroke-rose-500",
      fillBg: "rgba(244, 63, 94, 0.08)",
      radius: 29,
      emoji: "😰",
    },
  ];

  const svgLabelsColor = theme === "dark" ? "#94a3b8" : "#475569";
  const svgGridColor =
    theme === "dark" ? "rgba(255, 255, 255, 0.06)" : "rgba(15, 23, 42, 0.06)";
  const svgLineColor = theme === "dark" ? "#8da9c4" : "#134074";
  const svgTooltipBg = theme === "dark" ? "#0d0a1b" : "#0b2545";

  return (
    <div
      ref={cardsRef}
      className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6"
    >
      {/* 1. Lucidity Trend Line Chart */}
      <div className="insight-card bg-liquid-glass shadow-liquid border border-theme-surface rounded-3xl p-6 relative flex flex-col justify-between overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-theme-surface-border to-transparent opacity-100" />

        <div>
          <h3 className="text-xl font-serif font-black text-dream-blue dark:text-white mb-1 flex items-center gap-2 text-glow-blue">
            <Eye className="w-5 h-5 text-dream-indigo" />
            Lucidity Currents
          </h3>
          <p className="text-xs text-theme-muted mb-4">
            Fluctuations of consciousness over last 7 entries
          </p>
        </div>

        {/* SVG Graph */}
        <div className="w-full overflow-x-auto select-none">
          <svg
            ref={chartRef}
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full min-w-[340px] h-40 overflow-visible"
          >
            {/* Horizontal Grid lines */}
            {[1, 2, 3, 4, 5].map((level) => {
              const y =
                chartHeight -
                padding.bottom -
                ((level - 1) * (chartHeight - padding.top - padding.bottom)) /
                  4;
              return (
                <g key={level}>
                  <line
                    x1={padding.left}
                    y1={y}
                    x2={chartWidth - padding.right}
                    y2={y}
                    stroke={svgGridColor}
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={padding.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="text-[10px] font-bold"
                    fill={svgLabelsColor}
                  >
                    L{level}
                  </text>
                </g>
              );
            })}

            {/* Line Connection Path */}
            {points.length > 1 && (
              <path
                className="trend-path"
                d={pathD}
                fill="none"
                stroke={svgLineColor}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Coordinate Circle Points & Tooltips */}
            {points.map((p, idx) => (
              <g key={idx} className="group/pt origin-center">
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="5"
                  className="trend-point fill-white dark:fill-slate-900 cursor-pointer"
                  stroke={svgLineColor}
                  strokeWidth="2.5"
                  style={{ transformOrigin: `${p.x}px ${p.y}px` }}
                />

                {/* Micro Hover Glow Circle */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="9"
                  className="opacity-0 group-hover/pt:opacity-20 fill-dream-indigo transition-all duration-200 pointer-events-none"
                />

                {/* SVG-based clean tooltip box */}
                <g className="opacity-0 group-hover/pt:opacity-100 transition-opacity duration-200 pointer-events-none z-30">
                  <rect
                    x={p.x - 60}
                    y={p.y - 38}
                    width="120"
                    height="26"
                    rx="8"
                    fill={svgTooltipBg}
                  />
                  <text
                    x={p.x}
                    y={p.y - 21}
                    textAnchor="middle"
                    className="text-[9px] font-bold fill-white"
                  >
                    {p.title.length > 15
                      ? p.title.slice(0, 13) + ".."
                      : p.title}{" "}
                    (L{p.lucidity})
                  </text>
                </g>
              </g>
            ))}

            {/* X-axis labels */}
            {points.map((p, idx) => (
              <text
                key={idx}
                x={p.x}
                y={chartHeight - 6}
                textAnchor="middle"
                className="text-[9px] font-semibold"
                fill={svgLabelsColor}
              >
                {p.date.slice(5)}
              </text>
            ))}
          </svg>
        </div>
      </div>

      {/* 2. Emotional Rings (Concentric Circles) */}
      <div className="insight-card bg-liquid-glass shadow-liquid border border-theme-surface rounded-3xl p-6 relative flex flex-col justify-between overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-theme-surface-border to-transparent opacity-100" />

        <div>
          <h3 className="text-xl font-serif font-black text-dream-blue dark:text-white mb-1 flex items-center gap-2 text-glow-blue">
            <Moon className="w-5 h-5 text-dream-indigo" />
            Emotional Resonance
          </h3>
          <p className="text-xs text-theme-muted mb-4">
            Mood distribution breakdown within your dreamscapes
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
          {/* Concentric rings SVG */}
          <div className="relative w-36 h-36 flex items-center justify-center select-none">
            <svg
              ref={ringRef}
              viewBox="0 0 140 140"
              className="w-full h-full rotate-270"
            >
              {moodRings.map((r, idx) => {
                const count = moodBreakdown[r.type as MoodType] || 0;
                const percent = totalCount > 0 ? (count / totalCount) * 100 : 0;
                const circumference = 2 * Math.PI * r.radius;
                return (
                  <g key={idx}>
                    {/* Ring track */}
                    <circle
                      cx="70"
                      cy="70"
                      r={r.radius}
                      className="fill-none stroke-slate-100 dark:stroke-white/5"
                      strokeWidth="6"
                    />
                    {/* Active percentage path */}
                    <circle
                      cx="70"
                      cy="70"
                      r={r.radius}
                      className={`fill-none ${r.color} mood-ring`}
                      strokeWidth="6.5"
                      strokeLinecap="round"
                      data-percent={percent}
                      strokeDasharray={circumference}
                      strokeDashoffset={circumference}
                    />
                  </g>
                );
              })}
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <RefreshCw className="w-5 h-5 text-dream-indigo dark:text-indigo-400 animate-[spin_16s_linear_infinite]" />
              <span className="text-[10px] font-black text-theme-secondary mt-1 uppercase tracking-wider">
                Aura
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="space-y-2.5 w-full sm:w-auto">
            {moodRings.map((r) => {
              const count = moodBreakdown[r.type as MoodType] || 0;
              const percent =
                totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
              return (
                <div
                  key={r.type}
                  className="flex items-center justify-between sm:justify-start gap-4 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">{r.emoji}</span>
                    <span className="capitalize font-semibold text-theme-secondary w-16">
                      {r.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-16 bg-slate-100 dark:bg-slate-950/35 h-2 rounded-full overflow-hidden border border-slate-200 dark:border-white/5">
                      <div
                        className={`h-full rounded-full ${r.color.replace("stroke-", "bg-")}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="font-bold text-theme-muted min-w-[30px] text-right">
                      {percent}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Category Bar Comparison */}
      <div className="insight-card bg-liquid-glass shadow-liquid border border-theme-surface rounded-3xl p-6 relative flex flex-col justify-between overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-theme-surface-border to-transparent opacity-100" />

        <div>
          <h3 className="text-xl font-serif font-black text-dream-blue dark:text-white mb-1 flex items-center gap-2 text-glow-blue">
            <BarChart2 className="w-5 h-5 text-dream-indigo" />
            Timeline Dimension Categories
          </h3>
          <p className="text-xs text-theme-muted mb-4">
            Occurrences compared across categories
          </p>
        </div>

        <div className="space-y-3.5 py-1">
          {Object.entries(typesBreakdown).map(([type, count]) => {
            const percentage = totalCount > 0 ? (count / totalCount) * 100 : 0;
            return (
              <div key={type} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="capitalize text-theme-secondary">
                    {type}
                  </span>
                  <span className="text-theme-muted">
                    {count} {count === 1 ? "record" : "records"} (
                    {Math.round(percentage)}%)
                  </span>
                </div>
                <div className="h-3 bg-slate-100 dark:bg-slate-950/30 w-full rounded-full border border-slate-200/50 dark:border-white/5 overflow-hidden">
                  <div
                    className="h-full bg-dream-blue dark:bg-indigo-900/60 rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Subconscious Themes Word Cloud */}
      <div className="insight-card bg-liquid-glass shadow-liquid border border-theme-surface rounded-3xl p-6 relative flex flex-col justify-between overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-theme-surface-border to-transparent opacity-100" />

        <div>
          <h3 className="text-xl font-serif font-black text-dream-blue dark:text-white mb-1 flex items-center gap-2 text-glow-blue">
            <AlertOctagon className="w-5 h-5 text-dream-indigo" />
            Symbolic Anchors
          </h3>
          <p className="text-xs text-theme-muted mb-4">
            Most recurring patterns mapped from tags
          </p>
        </div>

        {topTags.length === 0 ? (
          <div className="text-center py-8 text-xs text-theme-muted italic">
            Add tags to your dream logs to populate the tag cloud.
          </div>
        ) : (
          <div className="flex flex-wrap gap-2.5 justify-center py-4 select-none">
            {topTags.map(([tag, count], idx) => {
              // Calculate weights for font sizes
              const baseSize = 0.8; // rem
              const sizeFactor = 0.15 * count; // size increments
              const fontSize = `${Math.min(1.6, baseSize + sizeFactor)}rem`;

              // Color scale
              const colors = [
                "text-dream-blue dark:text-slate-100 bg-white/70 dark:bg-slate-900/80 border-slate-300 dark:border-white/15 shadow-sm font-black",
                "text-dream-indigo dark:text-indigo-300 bg-white/50 dark:bg-indigo-950/20 border-slate-200 dark:border-indigo-900/30 font-bold",
                "text-indigo-800 dark:text-indigo-400 bg-slate-50/70 dark:bg-slate-900/40 border-slate-200 dark:border-white/5 font-semibold",
                "text-slate-600 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/30 border-slate-200 dark:border-white/5 font-medium",
              ];
              const colorClass = colors[Math.min(colors.length - 1, idx)];

              return (
                <span
                  key={tag}
                  style={{ fontSize }}
                  className={`px-3 py-1.5 rounded-2xl border transition duration-200 hover:-translate-y-0.5 hover:shadow-sm ${colorClass}`}
                >
                  #{tag}
                  <span className="text-[10px] opacity-50 ml-1 font-sans">
                    ({count})
                  </span>
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
export default DreamInsights;
