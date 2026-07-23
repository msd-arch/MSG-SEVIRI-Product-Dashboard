"use client";

import { useData } from "../lib/DataContext";
import { fmtDay, fmtUTC } from "../lib/format";
import { LoadingState, ErrorState } from "../components/States";

const STEPS: { title: string; body: string; icon: string }[] = [
  { icon: "📡", title: "HRIT ground station (.nat)", body: "Native MSG/SEVIRI Level-1.5 files received from the local HRIT station." },
  { icon: "🗂️", title: "Directory discovery", body: "The 2026 archive tree is scanned to enumerate available days and times." },
  { icon: "⏱️", title: "Sample selection", body: "A few UTC slots per day are chosen to keep volume manageable while covering the diurnal cycle." },
  { icon: "⬇️", title: "Download (once)", body: "Selected native files are fetched to local disk a single time, then reused." },
  { icon: "🧩", title: "SatPy decode", body: "seviri_l1b_native reader loads calibrated radiances/brightness temperatures." },
  { icon: "🎨", title: "Channels + RGB composites", body: "Single channels plus ~40+ RGB recipes are generated with SatPy." },
  { icon: "🗺️", title: "Reproject to Web Mercator", body: "Every product is resampled to EPSG:3857 over the shared ROI so images align on a map." },
  { icon: "📄", title: "manifest.json", body: "A catalog of every PNG (days, slots, products, labels, bounds) is written." },
  { icon: "🖥️", title: "This website", body: "The static dashboard reads the manifest and renders the browser, layers map and this page." },
];

export default function PipelinePage() {
  const { manifest, loading, error } = useData();
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  if (!manifest) return null;

  const stats = [
    { label: "Days", value: String(manifest.days.length) },
    { label: "Time slots", value: String(manifest.slots.length) },
    { label: "Products", value: String(manifest.products.length) },
    { label: "Total images", value: manifest.count.toLocaleString() },
  ];

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-semibold">Processing Pipeline</h1>
      <p className="mt-1 text-sm text-dim">
        How raw satellite data becomes the products in this dashboard — with live figures
        pulled from the loaded manifest.
      </p>

      {/* Live stat cards */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-soft bg-elev p-4">
            <div className="tnum text-3xl font-semibold text-accent">{s.value}</div>
            <div className="mt-1 text-xs uppercase tracking-wide text-faint">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <InfoCard label="Region (ROI)">
          {manifest.region.west}–{manifest.region.east}°E, {manifest.region.south}–
          {manifest.region.north}°N
        </InfoCard>
        <InfoCard label="Projection">{manifest.projection}</InfoCard>
        <InfoCard label="Slots sampled">
          {manifest.slots.map((s) => `${fmtUTC(s)}`).join(" · ")} UTC
        </InfoCard>
        <InfoCard label="Date range">
          {fmtDay(manifest.days[0])} → {fmtDay(manifest.days[manifest.days.length - 1])}
        </InfoCard>
        <InfoCard label="Generated">{manifest.generated?.replace("T", " ") ?? "—"}</InfoCard>
        <InfoCard label="Source">
          <a href={manifest.source} target="_blank" rel="noopener noreferrer" className="text-accent break-all hover:underline">
            {manifest.source}
          </a>
        </InfoCard>
      </div>

      {/* Step diagram */}
      <h2 className="mt-8 text-lg font-semibold">End-to-end flow</h2>
      <div className="mt-3 overflow-x-auto pb-2">
        <div className="flex min-w-max items-stretch gap-2">
          {STEPS.map((step, i) => (
            <div key={step.title} className="flex items-stretch">
              <div className="flex w-52 flex-col rounded-xl border border-soft bg-elev p-3">
                <div className="mb-1 flex items-center gap-2">
                  <span className="text-lg" aria-hidden>{step.icon}</span>
                  <span className="text-[11px] font-semibold text-accent">Step {i + 1}</span>
                </div>
                <div className="text-sm font-semibold leading-snug">{step.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-dim">{step.body}</p>
              </div>
              {i < STEPS.length - 1 && (
                <div className="flex items-center px-1 text-xl text-faint" aria-hidden>→</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InfoCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-soft bg-elev p-4">
      <div className="text-xs uppercase tracking-wide text-faint">{label}</div>
      <div className="mt-1 text-sm text-main">{children}</div>
    </div>
  );
}
