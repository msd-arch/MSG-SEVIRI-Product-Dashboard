// Types + loader for the forecast-cloud sequence manifest produced by
// forecast_cloud.py (observed MSG IR + WRF-derived synthetic IR frames).
// This is separate from the main msg_products catalog and is fetched on its
// own so a missing file degrades gracefully instead of breaking the app.

export type FrameType = "observed" | "forecast";

export interface ForecastFrame {
  type: FrameType;
  valid: string;               // ISO, e.g. "2026-07-06T13:00:00"
  valid_utc: string;           // "2026-07-06 13:00 UTC"
  lead_hours: number;          // 0 for observed
  cloud_cover_pct: number | null;
  file: string;                // PNG basename under /forecast_cloud/
  label: string;
}

export interface ForecastSequence {
  id: string;                  // "20260706_1200_d01"
  domain: string;              // "d01"
  anchor: string;              // ISO
  anchor_utc: string;          // "Mon, 06 Jul 2026 12:00:00 UTC"
  forecast_hours: number;
  step_hours: number;
  step_minutes?: number;
  frame_count: number;
  frames: ForecastFrame[];
}

export interface ForecastManifest {
  generated: string;
  kind: string;                // "forecast_cloud_sequence"
  projection: string;          // "EPSG:3857"
  bounds: [[number, number], [number, number]]; // [[S,W],[N,E]]
  region: { west: number; south: number; east: number; north: number };
  ir_scale_K: [number, number]; // [190, 310]
  style: string;               // "windy" | "grayscale"
  sources?: Record<string, string>;
  method?: string;
  sequence_count: number;
  frame_count: number;
  sequences: ForecastSequence[];
}

// See DataContext.tsx's BASE for why this is prefixed at build time.
export const FORECAST_BASE = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/forecast_cloud`;

export type LoadStatus = "loading" | "ready" | "missing";

/** Fetch the forecast manifest. Returns null (not throw) when it's absent or
 *  empty, so the page can show a calm "no data yet" state. */
export async function loadForecastManifest(): Promise<ForecastManifest | null> {
  try {
    const res = await fetch(`${FORECAST_BASE}/manifest.json`, { cache: "no-store" });
    if (!res.ok) return null;
    const m = (await res.json()) as ForecastManifest;
    if (!m?.sequences?.length) return null;
    return m;
  } catch {
    return null;
  }
}

/** Absolute (site-root) URL for a frame's PNG. */
export function frameUrl(file: string): string {
  return `${FORECAST_BASE}/${file}`;
}

// Windy-style IR colour stops, mirrored from forecast_cloud.py's _windy_ir_cmap
// so the on-page legend matches the rendered PNGs exactly. Positions are the
// normalized fraction of the ir_scale_K range (0 = cold/vmin, 1 = warm/vmax).
export const WINDY_IR_STOPS: { at: number; color: string }[] = [
  { at: 0.0, color: "#7a00a8" },
  { at: 0.083, color: "#d40000" },
  { at: 0.167, color: "#ff8c00" },
  { at: 0.25, color: "#ffe800" },
  { at: 0.333, color: "#ffffff" },
  { at: 0.542, color: "#b4b4b4" },
  { at: 0.75, color: "#5a5a5a" },
  { at: 1.0, color: "#0a0a0a" },
];

export function windyGradientCss(): string {
  const stops = WINDY_IR_STOPS.map((s) => `${s.color} ${(s.at * 100).toFixed(1)}%`);
  return `linear-gradient(90deg, ${stops.join(", ")})`;
}
