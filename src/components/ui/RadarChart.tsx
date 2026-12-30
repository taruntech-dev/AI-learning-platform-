"use client";

import React, { useState } from "react";
import { getCompetencyColors, getCompetencyLevel } from "@/lib/utils";
import { Badge } from "./Badge";

export interface RadarDataPoint {
  label: string;
  score: number; // 0 to 100
  targetScore?: number; // default e.g. 80
}

interface RadarChartProps {
  data: RadarDataPoint[];
  title?: string;
  subtitle?: string;
  size?: number;
}

export function RadarChart({
  data,
  title = "Demonstrable Competency Profile",
  subtitle = "Visual representation of measured performance across key skill domains",
  size = 380,
}: RadarChartProps) {
  const [activeView, setActiveView] = useState<"radar" | "bars">("radar");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const radius = size / 2 - 45;
  const center = size / 2;
  const numPoints = data.length;
  const angleStep = (Math.PI * 2) / numPoints;

  // Grid levels at 25%, 50%, 75%, 100%
  const levels = [0.25, 0.5, 0.75, 1.0];

  // Helper to calculate coordinates
  const getCoordinates = (index: number, valueRatio: number) => {
    const angle = index * angleStep - Math.PI / 2;
    return {
      x: center + radius * valueRatio * Math.cos(angle),
      y: center + radius * valueRatio * Math.sin(angle),
    };
  };

  // User polygon path
  const userPoints = data.map((d, i) => getCoordinates(i, d.score / 100));
  const userPolygonString = userPoints.map((p) => `${p.x},${p.y}`).join(" ");

  // Target polygon path (80% benchmark)
  const targetPoints = data.map((d, i) =>
    getCoordinates(i, (d.targetScore ?? 80) / 100)
  );
  const targetPolygonString = targetPoints.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 shadow-sm transition-all hover:shadow-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 border-b border-slate-100 dark:border-slate-800/80 pb-3">
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">
            {title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg text-xs self-start">
          <button
            onClick={() => setActiveView("radar")}
            className={`px-2.5 py-1 rounded-md font-medium transition-all ${
              activeView === "radar"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Radar Map
          </button>
          <button
            onClick={() => setActiveView("bars")}
            className={`px-2.5 py-1 rounded-md font-medium transition-all ${
              activeView === "bars"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Metrics Table
          </button>
        </div>
      </div>

      {activeView === "radar" ? (
        <div className="flex flex-col items-center justify-center py-2">
          <div className="relative">
            <svg
              width={size}
              height={size}
              className="overflow-visible select-none max-w-full h-auto"
              viewBox={`0 0 ${size} ${size}`}
            >
              <defs>
                <linearGradient id="userGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.25" />
                </linearGradient>
                <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Background ambient glow */}
              <circle cx={center} cy={center} r={radius} fill="url(#centerGlow)" />

              {/* Concentric grid rings */}
              {levels.map((lvl, index) => (
                <g key={lvl}>
                  <circle
                    cx={center}
                    cy={center}
                    r={radius * lvl}
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800"
                    strokeWidth="1"
                    strokeDasharray={index < 3 ? "3 3" : undefined}
                  />
                  <text
                    x={center + 6}
                    y={center - radius * lvl + 12}
                    className="text-[9px] fill-slate-400 dark:fill-slate-500 font-mono"
                  >
                    {Math.round(lvl * 100)}%
                  </text>
                </g>
              ))}

              {/* Radial spoke axes */}
              {data.map((_, i) => {
                const p = getCoordinates(i, 1.0);
                return (
                  <line
                    key={i}
                    x1={center}
                    y1={center}
                    x2={p.x}
                    y2={p.y}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800/90"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Target 80% Benchmark Polygon (dashed) */}
              <polygon
                points={targetPolygonString}
                fill="none"
                stroke="#94a3b8"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                className="opacity-70"
              />

              {/* User Measured Competency Polygon */}
              <polygon
                points={userPolygonString}
                fill="url(#userGrad)"
                stroke="#4f46e5"
                strokeWidth="2.5"
                className="transition-all duration-300 drop-shadow-sm"
              />

              {/* Data points & tooltips */}
              {userPoints.map((p, i) => {
                const item = data[i];
                const level = getCompetencyLevel(item.score);
                const colors = getCompetencyColors(level);
                const isHovered = hoveredIdx === i;

                return (
                  <g
                    key={i}
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isHovered ? 6 : 4.5}
                      className={`${colors.bar} stroke-white dark:stroke-slate-900 stroke-2 transition-all duration-150`}
                    />
                  </g>
                );
              })}

              {/* Spoke label text */}
              {data.map((d, i) => {
                const p = getCoordinates(i, 1.18);
                const isHovered = hoveredIdx === i;
                return (
                  <text
                    key={i}
                    x={p.x}
                    y={p.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className={`text-[10px] sm:text-[11px] font-medium transition-all ${
                      isHovered
                        ? "fill-indigo-600 dark:fill-indigo-400 font-bold scale-105"
                        : "fill-slate-600 dark:fill-slate-400"
                    }`}
                  >
                    {d.label.length > 18 ? d.label.substring(0, 16) + "…" : d.label}
                  </text>
                );
              })}
            </svg>
          </div>

          {/* Legend and Active Point Callout */}
          <div className="w-full mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <span className="w-3 h-3 rounded-full bg-indigo-600 inline-block" />
                Measured Demonstrable Competency
              </span>
              <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <span className="w-3 h-0.5 border-t border-dashed border-slate-400 inline-block" />
                Target Benchmark (80%)
              </span>
            </div>

            {hoveredIdx !== null ? (
              <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-md text-indigo-700 dark:text-indigo-300 animate-fadeIn">
                <span className="font-semibold">{data[hoveredIdx].label}:</span>
                <span className="font-bold">{data[hoveredIdx].score}%</span>
                <Badge variant={getCompetencyLevel(data[hoveredIdx].score).toLowerCase().replace(" ", "-") as any}>
                  {getCompetencyLevel(data[hoveredIdx].score)}
                </Badge>
              </div>
            ) : (
              <span className="text-[11px] text-slate-400 italic">
                Hover any node to inspect granular score
              </span>
            )}
          </div>
        </div>
      ) : (
        /* Breakdown Bars View */
        <div className="space-y-3.5 py-2">
          {data.map((item, idx) => {
            const level = getCompetencyLevel(item.score);
            const colors = getCompetencyColors(level);
            const target = item.targetScore ?? 80;
            const delta = item.score - target;

            return (
              <div
                key={idx}
                className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${colors.dot}`} />
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      {item.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.score}%
                    </span>
                    <Badge variant={level.toLowerCase().replace(" ", "-") as any}>
                      {level}
                    </Badge>
                  </div>
                </div>

                {/* Progress bar with target indicator */}
                <div className="relative w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${colors.bar}`}
                    style={{ width: `${item.score}%` }}
                  />
                  {/* Target marker line at 80% */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-slate-900 dark:bg-white/80 z-10"
                    style={{ left: `${target}%` }}
                    title={`Target Mastery: ${target}%`}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>
                    Target benchmark: <strong className="font-semibold">{target}%</strong>
                  </span>
                  <span>
                    {delta >= 0 ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        +{delta}% above target
                      </span>
                    ) : (
                      <span className="text-rose-600 dark:text-rose-400 font-semibold">
                        {Math.abs(delta)}% gap to close
                      </span>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
