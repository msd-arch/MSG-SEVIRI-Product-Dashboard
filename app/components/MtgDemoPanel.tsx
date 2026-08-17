"use client";

import type { MtgManifest, MtgScan } from "../lib/hazardTypes";

const CH_ORDER = ["vis_06", "nir_22", "ir_38", "ir_105"];

function ScanCard({ scan, base }: { scan: MtgScan; base: string }) {
  return (
    <div className="rounded-xl border border-soft bg-elev p-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold">{scan.scan_id} — {new Date(scan.valid).toUTCString().slice(0, 22)} UTC</h4>
        <span className="whitespace-nowrap rounded-full border border-amber-400/50 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
          demo
        </span>
      </div>
      {scan.status !== "demo" ? (
        <p className="mt-2 text-sm text-dim">Status: {scan.status}</p>
      ) : (
        <>
          <p className="mt-1 text-xs text-faint">{scan.n_chunks} chunks reconstructed via fci_l1c_nc</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CH_ORDER.filter((c) => scan.channels[c]?.status === "ok").map((c) => (
              <div key={c} className="overflow-hidden rounded-lg border border-soft bg-[#05080e]">
                <img src={`${base}/${scan.channels[c].file}`} alt={scan.channels[c].label} className="aspect-[6/5] w-full object-cover" />
                <p className="p-1.5 text-center text-[10px] text-faint">{scan.channels[c].label}</p>
              </div>
            ))}
          </div>
          {scan.products.night_fog_diff?.status === "ok" && (
            <div className="mt-3 flex items-center gap-3 rounded-lg border border-soft bg-[#05080e] p-2">
              <img
                src={`${base}/${scan.products.night_fog_diff.file}`}
                alt="Night Fog Difference"
                className="h-20 w-28 rounded object-cover"
              />
              <div className="text-xs text-dim">
                <p className="font-semibold text-main">Night Fog Difference (IR 3.8 − IR 10.5)</p>
                <p className="mt-0.5">
                  Both demo scans are daytime — IR 3.8 carries solar-reflection contamination, so this range
                  ({scan.products.night_fog_diff.range?.map((v) => v.toFixed(1)).join(" to ")} K) does not
                  represent the true night-fog signature (~1–3 K). Pipeline is real and correct; a night scan
                  would show the genuine signal.
                </p>
              </div>
            </div>
          )}
          {scan.products.dust_rgb?.status === "skipped" && (
            <p className="mt-2 text-[11px] text-faint">Dust RGB: skipped — {scan.products.dust_rgb.reason}</p>
          )}
        </>
      )}
    </div>
  );
}

export default function MtgDemoPanel({ manifest, base }: { manifest: MtgManifest; base: string }) {
  return (
    <section className="rounded-2xl border border-amber-400/40 bg-amber-400/[0.04] p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold">MTG/FCI HRFI — Demo Ingestion</h2>
        <span className="rounded-full border border-amber-400/50 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-300">
          DEMO — 2 archival scans, not live
        </span>
      </div>
      <p className="mt-2 text-sm text-dim">{manifest.note}</p>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {manifest.scans.map((s) => (
          <ScanCard key={s.scan_id} scan={s} base={base} />
        ))}
      </div>
    </section>
  );
}
