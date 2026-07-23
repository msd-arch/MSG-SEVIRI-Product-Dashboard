"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  loadForecastManifest, frameUrl, windyGradientCss,
  type ForecastManifest, type LoadStatus,
} from "../lib/forecast";

// Leaflet must not run during SSR.
const ForecastMap = dynamic(() => import("../components/ForecastMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#05080e] text-dim">
      <div className="spinner" aria-hidden />
    </div>
  ),
});

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-06-29T01:00:00" -> "29 Jun 2026 · 01:00 UTC" (no timezone shift). */
function fmtAnchor(iso: string): string {
  const m = /(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
  if (!m) return iso;
  const [, y, mo, d, hh, mm] = m;
  return `${parseInt(d, 10)} ${MONTHS[parseInt(mo, 10) - 1]} ${y} · ${hh}:${mm} UTC`;
}
/** Short chip label: "29 Jun · 01:00". */
function fmtChip(iso: string): string {
  const m = /(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
  if (!m) return iso;
  const [, , mo, d, hh, mm] = m;
  return `${parseInt(d, 10)} ${MONTHS[parseInt(mo, 10) - 1]} · ${hh}:${mm}`;
}

/** Lead-time label, minute-aware so 15-min (d02) frames read correctly:
 *  0.25 -> "T+15m", 1 -> "T+1h", 1.5 -> "T+1h30m". */
function fmtLead(hours: number): string {
  const total = Math.round(hours * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h && m) return `T+${h}h${String(m).padStart(2, "0")}m`;
  if (h) return `T+${h}h`;
  return `T+${m}m`;
}

const FRAME_MS = 700;

export default function ForecastPage() {
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [manifest, setManifest] = useState<ForecastManifest | null>(null);
  const [seqIdx, setSeqIdx] = useState(0);
  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [opacity, setOpacity] = useState(1);

  const preloadRef = useRef<HTMLImageElement[]>([]);

  // Load the forecast manifest (independent of the main catalog).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const m = await loadForecastManifest();
      if (cancelled) return;
      if (m) { setManifest(m); setStatus("ready"); }
      else { setStatus("missing"); }
    })();
    return () => { cancelled = true; };
  }, []);

  const seq = manifest?.sequences[seqIdx] ?? null;
  const frame = seq?.frames[frameIdx] ?? null;
  const nFrames = seq?.frames.length ?? 0;

  // Preload every frame of the selected sequence -> smooth, flash-free playback.
  useEffect(() => {
    if (!seq) return;
    preloadRef.current = seq.frames.map((f) => {
      const img = new Image();
      img.src = frameUrl(f.file);
      return img;
    });
  }, [seq]);

  // Belt-and-suspenders: always make sure the *next* frame is warm.
  useEffect(() => {
    if (!seq || nFrames < 2) return;
    const next = seq.frames[(frameIdx + 1) % nFrames];
    const img = new Image();
    img.src = frameUrl(next.file);
  }, [seq, frameIdx, nFrames]);

  // Auto-advance while playing, looping.
  useEffect(() => {
    if (!playing || nFrames < 2) return;
    const id = window.setInterval(
      () => setFrameIdx((i) => (i + 1) % nFrames),
      FRAME_MS,
    );
    return () => window.clearInterval(id);
  }, [playing, nFrames]);

  const selectSeq = (i: number) => { setSeqIdx(i); setFrameIdx(0); };

  const gradient = useMemo(
    () => (manifest?.style === "grayscale"
      ? "linear-gradient(90deg, #ffffff, #0a0a0a)"
      : windyGradientCss()),
    [manifest?.style],
  );

  if (status === "loading") {
    return (
      <div className="flex h-[calc(100vh-57px)] flex-col items-center justify-center gap-4 text-dim">
        <div className="spinner" aria-hidden />
        <p>Loading forecast sequences…</p>
      </div>
    );
  }

  if (status === "missing" || !manifest || !seq || !frame) {
    return <NoForecastData />;
  }

  const [kmin, kmax] = manifest.ir_scale_K;

  return (
    <div className="relative h-[calc(100vh-57px)] w-full overflow-hidden bg-[#05080e]">
      {/* Full-bleed map */}
      <div className="absolute inset-0">
        <ForecastMap
          bounds={manifest.bounds}
          url={frameUrl(frame.file)}
          opacity={opacity}
        />
      </div>

      {/* ── Floating title / controls card (top-left) ───────────────── */}
      <div className="absolute left-4 top-4 z-[500] w-[290px] max-w-[calc(100vw-2rem)] rounded-xl border border-app bg-app/80 p-4 shadow-card backdrop-blur">
        <div className="flex items-center gap-2">
          <span className="text-lg leading-none" aria-hidden>🛰️</span>
          <h1 className="text-sm font-semibold">Forecasted Infrared</h1>
        </div>
        <p className="mt-1 text-[11px] leading-snug text-faint">
          MSG IR 10.8&nbsp;µm observation → WRF-derived synthetic IR, one continuous
          observed → forecast timeline.
        </p>

        {/* Sequence picker */}
        <div className="mt-3">
          <div className="mb-1 text-[11px] uppercase tracking-wide text-faint">Sequence</div>
          <div className="flex flex-col gap-1.5">
            {manifest.sequences.map((s, i) => {
              const active = i === seqIdx;
              return (
                <button
                  key={s.id}
                  onClick={() => selectSeq(i)}
                  className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
                    active
                      ? "border-accent bg-accent/15 text-main"
                      : "border-soft text-dim hover:border-accent hover:text-main"
                  }`}
                >
                  <span className="font-medium">{fmtChip(s.anchor)}</span>
                  <span className="text-[10px] uppercase text-faint">{s.domain}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Opacity */}
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-[11px] text-faint">
            <span className="uppercase tracking-wide">Overlay opacity</span>
            <span className="tnum">{Math.round(opacity * 100)}%</span>
          </div>
          <input
            type="range" min={0} max={1} step={0.05} value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            className="h-1 w-full"
            aria-label="Overlay opacity"
          />
        </div>

        {/* IR legend */}
        <div className="mt-3">
          <div className="mb-1 text-[11px] uppercase tracking-wide text-faint">
            Brightness temp (K)
          </div>
          <div className="h-2 w-full rounded" style={{ background: gradient }} />
          <div className="mt-1 flex items-center justify-between text-[10px] text-faint">
            <span>{kmin} K · cold tops</span>
            <span>warm · {kmax} K</span>
          </div>
        </div>
      </div>

      {/* ── Bottom timeline bar ─────────────────────────────────────── */}
      <div className="absolute inset-x-4 bottom-4 z-[500] rounded-xl border border-app bg-app/80 p-3 shadow-card backdrop-blur sm:inset-x-6">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-3">
          {/* Readout row */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-[#05244a] transition-transform hover:scale-105"
              aria-label={playing ? "Pause" : "Play"}
              title={playing ? "Pause" : "Play"}
            >
              {playing ? "❚❚" : "▶"}
            </button>

            <FrameBadge type={frame.type} />

            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tnum">{frame.valid_utc}</span>
              <span className="text-[11px] text-faint">
                {frame.type === "observed"
                  ? "Observed MSG / SEVIRI"
                  : `Forecast WRF ${seq.domain.toUpperCase()} · ${fmtLead(frame.lead_hours)}`}
                {frame.type === "forecast" && frame.cloud_cover_pct != null
                  ? ` · cloud cover ${frame.cloud_cover_pct}%`
                  : ""}
              </span>
            </div>

            <span className="ml-auto text-[11px] text-faint tnum">
              frame {frameIdx + 1} / {nFrames}
            </span>
          </div>

          {/* Scrubber: clickable track + observed/forecast ticks */}
          <div className="px-1 pb-1 pt-2">
            <div className="relative h-1.5 w-full rounded-full bg-elev-2">
              {/* progress fill */}
              <div
                className="absolute left-0 top-0 h-full rounded-full bg-accent/70"
                style={{ width: nFrames > 1 ? `${(frameIdx / (nFrames - 1)) * 100}%` : "0%" }}
              />
              {/* ticks */}
              {seq.frames.map((f, i) => {
                const pos = nFrames > 1 ? (i / (nFrames - 1)) * 100 : 0;
                const isObs = f.type === "observed";
                const active = i === frameIdx;
                return (
                  <button
                    key={f.file}
                    onClick={() => setFrameIdx(i)}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 p-1.5"
                    style={{ left: `${pos}%` }}
                    title={`${f.valid_utc} — ${isObs ? "observed" : `forecast ${fmtLead(f.lead_hours)}`}`}
                    aria-label={f.valid_utc}
                  >
                    <span
                      className={`block rounded-full transition-all ${
                        active ? "h-3.5 w-3.5 ring-2 ring-white/70" : "h-2.5 w-2.5"
                      } ${isObs ? "bg-emerald-400" : "bg-amber-400"}`}
                    />
                  </button>
                );
              })}
            </div>
            {/* legend for the ticks */}
            <div className="mt-2 flex items-center gap-4 text-[10px] text-faint">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" /> Observed
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" /> Forecast
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FrameBadge({ type }: { type: "observed" | "forecast" }) {
  const obs = type === "observed";
  return (
    <span
      className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold uppercase tracking-wide ${
        obs
          ? "bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/30"
          : "bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30"
      }`}
    >
      {obs ? "Observed" : "Forecast"}
    </span>
  );
}

function NoForecastData() {
  return (
    <div className="mx-auto flex h-[calc(100vh-57px)] max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      <span className="text-3xl" aria-hidden>🛰️</span>
      <p className="text-lg font-semibold">No forecast data yet</p>
      <p className="text-sm text-dim">
        The observed → forecast sequences haven&apos;t been generated. Run{" "}
        <code className="rounded bg-elev px-1.5 py-0.5 text-accent">forecast_cloud.py</code>{" "}
        and copy its output to{" "}
        <code className="rounded bg-elev px-1.5 py-0.5 text-accent">public/forecast_cloud/</code>,
        then reload.
      </p>
    </div>
  );
}
