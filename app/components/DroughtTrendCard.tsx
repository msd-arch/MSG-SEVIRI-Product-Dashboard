"use client";

import type { DroughtTrend } from "../lib/hazardTypes";

export default function DroughtTrendCard({ trend }: { trend: DroughtTrend }) {
  const series = trend.series;
  const w = 320, h = 90, pad = 8;
  const vals = series.map((s) => s.ndvi);
  const min = Math.min(...vals, 0), max = Math.max(...vals, 0.6);
  const x = (i: number) => pad + (i / Math.max(1, series.length - 1)) * (w - 2 * pad);
  const y = (v: number) => h - pad - ((v - min) / (max - min || 1)) * (h - 2 * pad);
  const path = series.map((s, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(s.ndvi).toFixed(1)}`).join(" ");

  return (
    <div className={`rounded-xl border p-4 ${trend.flag ? "border-accent/60 bg-accent/[0.07]" : "border-soft bg-elev"}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">🏜️ Drought (NDVI trend) — {trend.region_en}</h3>
          <p dir="rtl" className="text-xs text-faint">{trend.region_ur}</p>
        </div>
        <span
          className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
            trend.flag ? "bg-accent text-[#05244a]" : "border border-soft text-faint"
          }`}
        >
          {trend.flag ? "Flagged" : "Stable"}
        </span>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 w-full" role="img" aria-label="NDVI trend">
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="var(--border-soft)" strokeWidth={1} />
        <path d={path} fill="none" stroke="var(--accent, #4da3ff)" strokeWidth={2} />
        {series.map((s, i) => (
          <circle key={s.date} cx={x(i)} cy={y(s.ndvi)} r={2.5} fill="var(--accent, #4da3ff)" />
        ))}
      </svg>

      <p className="mt-2 text-sm text-main">{trend.message_en}</p>
      <p dir="rtl" className="mt-1 text-sm text-dim">{trend.message_ur}</p>
      <div className="mt-2 flex items-center justify-between border-t border-soft pt-2">
        <span className="tnum text-xs text-faint">Confidence {(trend.confidence * 100).toFixed(0)}%</span>
        <span className="truncate text-right text-[11px] text-faint" title={trend.source}>{trend.source}</span>
      </div>
    </div>
  );
}
