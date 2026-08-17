"use client";

import { useEffect, useMemo, useState } from "react";
import { LoadingState } from "../components/States";
import HazardCard from "../components/HazardCard";
import DroughtTrendCard from "../components/DroughtTrendCard";
import MtgDemoPanel from "../components/MtgDemoPanel";
import { fmtDay } from "../lib/format";
import type { HazardsData, MtgManifest } from "../lib/hazardTypes";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function HazardsPage() {
  const [hazards, setHazards] = useState<HazardsData | null>(null);
  const [hazardsError, setHazardsError] = useState(false);
  const [mtg, setMtg] = useState<MtgManifest | null>(null);
  const [mtgError, setMtgError] = useState(false);
  const [loading, setLoading] = useState(true);

  const [day, setDay] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [showAll, setShowAll] = useState(false);
  const [showAllOutlook, setShowAllOutlook] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${BASE}/hazards.json`, { cache: "no-store" });
        if (res.ok) {
          const d: HazardsData = await res.json();
          if (!cancelled) {
            setHazards(d);
            setDay(d.days[0] ?? "");
            setCity(d.cities[0]?.name_en ?? "");
          }
        } else if (!cancelled) setHazardsError(true);
      } catch {
        if (!cancelled) setHazardsError(true);
      }
      try {
        const res = await fetch(`${BASE}/mtg_demo/mtg_manifest.json`, { cache: "no-store" });
        if (res.ok) {
          const m: MtgManifest = await res.json();
          if (!cancelled) setMtg(m);
        } else if (!cancelled) setMtgError(true);
      } catch {
        if (!cancelled) setMtgError(true);
      }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  // Reset the "show all" reveal whenever the selection changes, so a stale expanded
  // view from a different day/city doesn't linger.
  useEffect(() => { setShowAll(false); }, [day, city]);
  useEffect(() => { setShowAllOutlook(false); }, [city]);

  const dayAlerts = useMemo(() => {
    if (!hazards) return [];
    return hazards.alerts
      .filter((a) => a.city_en === city && a.slot !== "trend" && a.date === day)
      .sort((a, b) => Number(b.flag) - Number(a.flag) || a.hazard.localeCompare(b.hazard));
  }, [hazards, day, city]);
  const activeDayAlerts = useMemo(() => dayAlerts.filter((a) => a.flag), [dayAlerts]);
  const visibleDayAlerts = showAll ? dayAlerts : activeDayAlerts;

  const outlookAlerts = useMemo(() => {
    if (!hazards) return [];
    return hazards.alerts
      .filter((a) => a.city_en === city && a.slot === "trend")
      .sort((a, b) => Number(b.flag) - Number(a.flag));
  }, [hazards, city]);
  const activeOutlookAlerts = useMemo(() => outlookAlerts.filter((a) => a.flag), [outlookAlerts]);
  const visibleOutlookAlerts = showAllOutlook ? outlookAlerts : activeOutlookAlerts;

  if (loading) return <LoadingState label="Loading hazard data…" />;

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-semibold">Hazards</h1>
      <p className="mt-1 text-sm text-dim">
        Early-warning detectors for aviation and farming, built on real MSG/SEVIRI-derived signatures
        (fast/acute) and NDVI trends (slow/monitoring) — see the design doc for per-hazard product/threshold
        specification. Nothing here is a substitute for an official forecast.
      </p>

      {hazards && (
        <p className="mt-2 text-xs text-faint">
          {hazards.data_quality.msg} · {hazards.data_quality.wrf}
        </p>
      )}

      {hazardsError && (
        <div className="mt-6 rounded-xl border border-soft bg-elev p-6 text-center text-dim">
          Active-alerts data isn&apos;t available (<code className="rounded bg-elev-2 px-1.5 py-0.5 text-accent">hazards.json</code> missing).
          Run <code className="rounded bg-elev-2 px-1.5 py-0.5 text-accent">hazards.py</code> to generate it.
        </div>
      )}

      {hazards && (
        <>
          {/* Active Alerts panel */}
          <section className="mt-6">
            <h2 className="text-lg font-semibold">Active Alerts — Fast Hazards</h2>
            <div className="sticky top-[57px] z-20 mt-3 flex flex-wrap items-end gap-4 border-y border-soft bg-app/90 py-3 backdrop-blur">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-faint">Day</span>
                <select
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                  className="min-w-[170px] rounded-lg border border-app bg-elev px-3 py-2 text-sm text-main outline-none focus:border-accent"
                >
                  {hazards.days.map((d) => <option key={d} value={d}>{fmtDay(d)}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-faint">City / Airport</span>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="min-w-[220px] rounded-lg border border-app bg-elev px-3 py-2 text-sm text-main outline-none focus:border-accent"
                >
                  {hazards.cities.map((c) => <option key={c.name_en} value={c.name_en}>{c.name_en}</option>)}
                </select>
              </label>
              <span className="tnum ml-auto text-sm text-dim">
                <strong className="text-main">{activeDayAlerts.length}</strong> active of{" "}
                {dayAlerts.length}
              </span>
            </div>

            {dayAlerts.length === 0 ? (
              <p className="mt-6 text-center text-dim">No alerts for this day/city.</p>
            ) : activeDayAlerts.length === 0 && !showAll ? (
              <div className="mt-6 rounded-xl border border-soft bg-elev p-8 text-center">
                <div className="text-3xl" aria-hidden>✅</div>
                <p className="mt-2 font-semibold text-main">All clear</p>
                <p className="mt-1 text-sm text-dim">
                  All {dayAlerts.length} fast-hazard checks for {city} on this day came back clear.
                </p>
                <button
                  onClick={() => setShowAll(true)}
                  className="mt-4 rounded-lg border border-accent px-3 py-1.5 text-xs text-accent transition-colors hover:bg-accent hover:text-[#05244a]"
                >
                  Show all {dayAlerts.length} checked hazards
                </button>
              </div>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleDayAlerts.map((a, i) => <HazardCard key={i} alert={a} />)}
                </div>
                {activeDayAlerts.length < dayAlerts.length && (
                  <button
                    onClick={() => setShowAll((v) => !v)}
                    className="mt-3 text-xs text-accent hover:underline"
                  >
                    {showAll
                      ? "Show active only"
                      : `Show all ${dayAlerts.length} checked hazards (${dayAlerts.length - activeDayAlerts.length} clear, hidden)`}
                  </button>
                )}
              </>
            )}

            {outlookAlerts.length > 0 && (
              <>
                <h3 className="mt-6 text-sm font-semibold text-dim">Multi-day outlook (heat / cold wave)</h3>
                {activeOutlookAlerts.length === 0 && !showAllOutlook ? (
                  <div className="mt-3 rounded-xl border border-soft bg-elev p-4 text-center text-sm text-dim">
                    Both multi-day checks are clear for {city}.{" "}
                    <button onClick={() => setShowAllOutlook(true)} className="text-accent hover:underline">
                      Show them
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {visibleOutlookAlerts.map((a, i) => <HazardCard key={i} alert={a} />)}
                    </div>
                    {activeOutlookAlerts.length < outlookAlerts.length && (
                      <button
                        onClick={() => setShowAllOutlook((v) => !v)}
                        className="mt-3 text-xs text-accent hover:underline"
                      >
                        {showAllOutlook ? "Show active only" : "Show all (incl. clear)"}
                      </button>
                    )}
                  </>
                )}
              </>
            )}
          </section>

          {/* Trends panel */}
          {hazards.trends.length > 0 && (
            <section className="mt-8">
              <h2 className="text-lg font-semibold">Trends — Slow / Monitoring Hazards</h2>
              <p className="mt-1 text-sm text-dim">
                Multi-week monitoring products, not acute alerts — presented as a trend, not a warning.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                {hazards.trends.map((t, i) => <DroughtTrendCard key={i} trend={t} />)}
              </div>
            </section>
          )}

          {hazards.stubbed.length > 0 && (
            <details className="mt-8 rounded-xl border border-soft bg-elev p-4 text-sm text-dim">
              <summary className="cursor-pointer font-semibold text-main">
                What&apos;s stubbed / limited in this run ({hazards.stubbed.length})
              </summary>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">
                {hazards.stubbed.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </details>
          )}
        </>
      )}

      {/* MTG demo panel */}
      <div className="mt-8">
        {mtg ? (
          <MtgDemoPanel manifest={mtg} base={`${BASE}/mtg_demo`} />
        ) : mtgError ? (
          <div className="rounded-xl border border-soft bg-elev p-6 text-center text-dim">
            MTG demo data isn&apos;t available (<code className="rounded bg-elev-2 px-1.5 py-0.5 text-accent">mtg_demo/mtg_manifest.json</code> missing).
          </div>
        ) : null}
      </div>
    </div>
  );
}
