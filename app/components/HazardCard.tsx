"use client";

import type { HazardAlert } from "../lib/hazardTypes";

const HAZARD_LABEL: Record<string, string> = {
  thunderstorm: "Thunderstorm / Severe Convection",
  hail: "Hail Storm",
  cloud_burst: "Cloud Burst",
  heavy_rain: "Heavy Rain",
  fog: "Fog",
  heat_wave: "Heat Wave",
  cold_wave: "Cold Wave",
  frost: "Frost",
  drought: "Drought",
  uv_index: "UV Index (proxy)",
  dust_storm: "Dust Storm",
  residue_burning: "Crop-Residue Burning (regional proxy)",
};

const HAZARD_ICON: Record<string, string> = {
  thunderstorm: "⛈️", hail: "🧊", cloud_burst: "🌧️", heavy_rain: "🌊",
  fog: "🌫️", heat_wave: "🌡️", cold_wave: "❄️", frost: "🥶",
  drought: "🏜️", uv_index: "☀️", dust_storm: "💨", residue_burning: "🔥",
};

// Confidence-meter color: red/amber/green only means something when the hazard is
// actually active — an inactive card's confidence is "how sure we are it's clear",
// which reads better as a neutral gray regardless of the number.
function meterColor(confidence: number, active: boolean) {
  if (!active) return "#6b7280"; // gray — confidence-in-clear, not a severity signal
  if (confidence >= 0.65) return "#ef4444"; // red
  if (confidence >= 0.45) return "#f59e0b"; // amber
  return "#84cc16"; // green
}

export default function HazardCard({ alert }: { alert: HazardAlert }) {
  const label = HAZARD_LABEL[alert.hazard] ?? alert.hazard;
  const icon = HAZARD_ICON[alert.hazard] ?? "⚠️";
  const pct = Math.round(alert.confidence * 100);
  const color = meterColor(alert.confidence, alert.flag);

  return (
    <div
      className={`overflow-hidden rounded-xl border transition-colors ${
        alert.flag
          ? "border-accent/60 bg-accent/[0.07]"
          : "border-soft bg-elev"
      }`}
    >
      {/* Severity strip — the pictorial cue you can read at a glance without text */}
      <div className="h-1.5 w-full" style={{ background: alert.flag ? color : "transparent" }} />

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-2xl"
              style={{
                borderColor: alert.flag ? color : "var(--soft, #2a3444)",
                background: alert.flag ? `${color}22` : "transparent",
              }}
              aria-hidden
            >
              {icon}
            </div>
            <div>
              <h3 className="text-sm font-semibold">{label}</h3>
              <p className="text-xs text-faint">
                {alert.city_en} · {alert.slot === "all" ? "daily summary" : alert.slot === "trend" ? "multi-day" : `${alert.slot.slice(0,2)}:${alert.slot.slice(2,4)} UTC`}
              </p>
            </div>
          </div>
          <span
            className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
              alert.flag ? "bg-accent text-[#05244a]" : "border border-soft text-faint"
            }`}
          >
            {alert.flag ? "Active" : "Clear"}
          </span>
        </div>

        <p className="mt-3 text-sm text-main">{alert.message_en}</p>
        <p dir="rtl" className="mt-1.5 text-sm text-dim">{alert.message_ur}</p>

        {/* Pictorial confidence meter instead of a bare number */}
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-elev-2">
            <div
              className="h-full rounded-full transition-[width]"
              style={{ width: `${pct}%`, background: color }}
            />
          </div>
          <span className="tnum w-9 text-right text-[11px] text-faint">{pct}%</span>
        </div>

        <div className="mt-2 border-t border-soft pt-2">
          <span className="block truncate text-[11px] text-faint" title={alert.source}>{alert.source}</span>
        </div>
      </div>
    </div>
  );
}
