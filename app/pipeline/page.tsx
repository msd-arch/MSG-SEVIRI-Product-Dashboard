"use client";

type Stage = {
  n: number;
  title: string;
  desc: React.ReactNode;
  chips?: { text: string; hl?: boolean }[];
  extra?: "physics" | "irscale";
};

const TRACK_A: Stage[] = [
  {
    n: 1,
    title: "HRIT ground station receive",
    desc: (
      <>
        MSG-2 (Meteosat-9) scans the full Earth disk from its Indian Ocean Data Coverage slot
        every 15 minutes across 12 spectral channels. A local HRIT ground station receives this
        downlink directly — <b className="text-main">not</b> EUMETSAT&apos;s public archive — and
        writes native Level-1.5 files.
      </>
    ),
    chips: [
      { text: ".nat — EUMETSAT native L1.5", hl: true },
      { text: "~3 km / ~1 km (HRV) resolution" },
      { text: "12 channels" },
    ],
  },
  {
    n: 2,
    title: "Directory discovery",
    desc: "The notebook scans the ground station's 2026 archive tree to see which day/time files actually exist — availability is real and uneven, not a clean grid.",
    chips: [{ text: "203.135.4.150:3666/HRIT_Native/2026/" }],
  },
  {
    n: 3,
    title: "Sample selection",
    desc: "A bounded subset of days and UTC slots is chosen so volume stays tractable — the dataset has grown twice already (17→46 products, 612→1,627 images) as more slots were added.",
    chips: [
      { text: "13 days", hl: true },
      { text: "7 UTC slots: 0000 · 0100 · 0200 · 0500 · 0845 · 1200 · 2000", hl: true },
    ],
  },
  {
    n: 4,
    title: "Download, once",
    desc: "Selected native files are fetched to local disk a single time and reused on every subsequent run of the notebook.",
  },
  {
    n: 5,
    title: "SatPy decode",
    desc: (
      <>
        The <code className="rounded bg-elev-2 px-1.5 py-0.5 text-xs">seviri_l1b_native</code>{" "}
        reader loads calibrated radiances and brightness temperatures out of the raw{" "}
        <code className="rounded bg-elev-2 px-1.5 py-0.5 text-xs">.nat</code> bytes.
      </>
    ),
    chips: [{ text: "satpy · seviri_l1b_native", hl: true }],
  },
  {
    n: 6,
    title: "Channels + RGB composites",
    desc: "12 single-channel products (thermal, water-vapour, visible) plus 34 RGB composite recipes — each a different linear combination of channel differences tuned to make one phenomenon (dust, fog, convection, ash…) visually stand out.",
    chips: [
      { text: "HRV · IR_016 · IR_039 · IR_087 · IR_097 · IR_108 · IR_120 · IR_134 · VIS006 · VIS008" },
      { text: "WV_062 · WV_073" },
      { text: "dust · airmass · night_microphysics · day_microphysics · convection · ash · fog · snow · natural_color · +25 more" },
    ],
  },
  {
    n: 7,
    title: "Reproject → Web Mercator ROI",
    desc: "Every product is resampled onto the same EPSG:3857 grid over the shared region of interest, so any two images line up pixel-for-pixel when stacked as map overlays.",
    chips: [
      { text: "region: W55 S20 E85 N40", hl: true },
      { text: "bounds: [[20,55],[40,85]]" },
    ],
  },
  {
    n: 8,
    title: "Interpretation report (human-authored)",
    desc: (
      <>
        A separate analysis pass over one snapshot (22 Jun 2026, 12:00 UTC) — 81 product variants
        interpreted: colour/shade keys measured directly off that image, plus a reading for each
        across Agriculture, Aviation, Natural Resources and Disaster Response, with a
        Pakistan-specific suggested-use paragraph per product. This report is the authored source{" "}
        <code className="rounded bg-elev-2 px-1.5 py-0.5 text-xs">product_info.json</code>&apos;s
        descriptions and four application texts were distilled from — it doesn&apos;t ship with
        the site, but the Browser page&apos;s product modal reads as its output.
      </>
    ),
    chips: [
      { text: "MSG_Product_Report_Pakistan.docx", hl: true },
      { text: "81 analyzed: 12 channels + 34 RGB + 26 channel-differences + 9 spectral indices" },
      { text: "22 of these overlap the 46 live products → became product_info.json" },
    ],
  },
  {
    n: 9,
    title: "Write the catalog",
    desc: "Two JSON files describe every image so the site never hardcodes a product or day list — drop a new export in and the site re-reads it.",
    chips: [
      { text: "manifest.json — 1,627 images catalogued", hl: true },
      { text: "product_info.json — 22/46 products documented (band recipe, resolution, availability, 4 applications)" },
    ],
  },
  {
    n: 10,
    title: "Output",
    desc: (
      <>
        The finished export — this is what actually sits in{" "}
        <code className="rounded bg-elev-2 px-1.5 py-0.5 text-xs">Downloads\msg_products\</code>{" "}
        today.
      </>
    ),
    chips: [
      { text: "MSG_<YYYYMMDD>_<HHMM>_<product>.png", hl: true },
      { text: "5,127 PNGs on disk · ~4.8 GB" },
    ],
  },
];

const TRACK_B: Stage[] = [
  {
    n: 1,
    title: "MSG inventory (local, no download)",
    desc: "Reuses the .nat files already sitting on disk from Pipeline A's acquisition — every file's timestamp is parsed from its name, nothing is re-fetched.",
    chips: [{ text: "nat_in\\*.nat", hl: true }],
  },
  {
    n: 2,
    title: "WRF discovery",
    desc: (
      <>
        The remote WRF archive is directory-listed (recursively, up to 2 levels deep) to find
        every{" "}
        <code className="rounded bg-elev-2 px-1.5 py-0.5 text-xs">
          wrfout_&lt;domain&gt;_&lt;date&gt;_&lt;time&gt;
        </code>{" "}
        file — a listing only, nothing downloaded yet.
      </>
    ),
    chips: [
      { text: "203.135.4.150:3666/WRF/", hl: true },
      { text: "domains: d01 · d02" },
    ],
  },
  {
    n: 3,
    title: "Date coordination",
    desc: "Every WRF valid-time is paired with its nearest MSG observation time; only pairs within tolerance survive. This is what keeps the job small — a handful of matched files instead of the whole archive.",
    chips: [{ text: "tolerance: ±15 min", hl: true }],
  },
  {
    n: 4,
    title: "Download matched WRF files only",
    desc: "Only the NetCDF files that actually paired with an MSG time are streamed down, cached, and (by default) deleted again once processed.",
    chips: [{ text: "wrf_cache\\wrfout_*.nc", hl: true }],
  },
  {
    n: 5,
    title: "Two parallel brightness-temperature fields",
    desc: "Observed — SatPy decodes the real IR_108 channel onto the same ROI grid as Pipeline A. Forecast — WRF has no satellite-brightness-temperature output, so one is derived: perturbation fields give actual temperature and pressure, then cloud optical depth is integrated downward until the atmosphere becomes opaque — the temperature at that level is what an IR sensor would see.",
    extra: "physics",
  },
  {
    n: 6,
    title: "Render to a shared IR scale",
    desc: "Both fields are painted with the identical 190–310 K colormap, so observed and forecast frames are directly, honestly comparable — no separate color scaling to hide a mismatch.",
    extra: "irscale",
  },
  {
    n: 7,
    title: "Comparison frame",
    desc: "A labelled observed | forecast side-by-side PNG is composited for each pair, annotated with the forecast lead time.",
    chips: [{ text: "T+<N>h lead time", hl: true }],
  },
  {
    n: 8,
    title: "Write the catalog",
    desc: "Same manifest shape as Pipeline A, plus two fields unique to a forecast: how far ahead each frame is looking, and how much of the frame is cloud.",
    chips: [
      { text: 'manifest.json — kind: "forecast_cloud"', hl: true },
      { text: "per-image: lead_hours, cloud_cover_pct" },
    ],
  },
  {
    n: 9,
    title: "Output",
    desc: (
      <>
        What actually sits in{" "}
        <code className="rounded bg-elev-2 px-1.5 py-0.5 text-xs">public\forecast_cloud\</code>{" "}
        and ships with the site today.
      </>
    ),
    chips: [
      { text: "MSG_<stamp>_obs_ir108.png", hl: true },
      { text: "MSG_<stamp>_wrf_<dom>_synthir.png", hl: true },
      { text: "MSG_<stamp>_compare_<dom>.png" },
    ],
  },
];

const PAGES = [
  {
    name: "Browser",
    desc: "Day / slot / product filters, grouped selector, responsive image grid, rich modal with band recipe, resolution and 4 application texts on click.",
    src: "msg_products",
  },
  {
    name: "Layers",
    desc: "EUMETView-style Leaflet map — stack multiple product overlays for one day/slot, each with opacity, solo, reorder, remove. Alignment works because every image shares one ROI grid.",
    src: "msg_products",
  },
  {
    name: "Forecast",
    desc: "One continuous timeline sliding from real MSG observation into WRF-derived synthetic IR — same map, same color scale, same overlay technique borrowed from Layers.",
    src: "forecast_cloud",
  },
  {
    name: "Pipeline",
    desc: "This page — a static diagram of both generation pipelines, end to end, with no manifest dependency of its own.",
    src: "static",
  },
  {
    name: "About",
    desc: "Static glossary — MSG-2, SEVIRI, IODC disk, terminator, single channel vs. RGB composite, PKT. No data dependency.",
    src: "static",
  },
];

function Chip({ text, hl }: { text: string; hl?: boolean }) {
  return (
    <code
      className={`inline-block rounded border px-2 py-0.5 text-[11px] leading-relaxed ${
        hl ? "border-accent/40 text-accent" : "border-soft text-dim"
      } bg-elev-2`}
    >
      {text}
    </code>
  );
}

function Track({
  eyebrow,
  title,
  script,
  stages,
}: {
  eyebrow: string;
  title: string;
  script: React.ReactNode;
  stages: Stage[];
}) {
  return (
    <section>
      <div className="flex items-baseline gap-3">
        <span className="rounded bg-accent-soft px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent">
          {eyebrow}
        </span>
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      <p className="mt-1 text-xs text-faint">{script}</p>

      <ol className="relative mt-5 flex flex-col gap-4 border-l border-soft pl-6">
        {stages.map((s) => (
          <li key={s.n} className="relative">
            <span className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full border-2 border-accent bg-app text-[11px] font-semibold text-accent">
              {s.n}
            </span>
            <div className="rounded-xl border border-soft bg-elev p-4">
              <div className="text-sm font-semibold">{s.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-dim">{s.desc}</p>
              {s.chips && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {s.chips.map((c) => (
                    <Chip key={c.text} text={c.text} hl={c.hl} />
                  ))}
                </div>
              )}
              {s.extra === "physics" && (
                <div className="mt-3 rounded-lg border-l-2 border-accent bg-elev-2 p-3 font-mono text-[11px] leading-loose text-dim overflow-x-auto">
                  <div className="text-faint"># actual temperature &amp; pressure from WRF perturbation fields</div>
                  <div>
                    θ = T&apos; + 300 K&nbsp;&nbsp;&nbsp;&nbsp;p = P&apos; + PB&nbsp;&nbsp;&nbsp;&nbsp;T = θ · (p / P₀)^(R/cₚ)
                  </div>
                  <div className="mt-2 text-faint"># downward optical-depth walk, top of atmosphere → surface</div>
                  <div>
                    τ += (0.145·q_water + 0.272·q_ice) · Δp/g · 1000{" "}
                    <span className="text-faint">[m²/g absorption: water / ice]</span>
                  </div>
                  <div>
                    cloud-top T = T at the first level where τ ≥ 1{" "}
                    <span className="text-faint">[clear columns fall back to TSK skin temp]</span>
                  </div>
                </div>
              )}
              {s.extra === "irscale" && (
                <div className="mt-3 flex items-center gap-3">
                  <div
                    className="h-3 w-full max-w-[260px] rounded border border-soft"
                    style={{
                      background:
                        "linear-gradient(90deg, #7a00a8 0%, #d40000 8.3%, #ff8c00 16.7%, #ffe800 25%, #ffffff 33.3%, #b4b4b4 54.2%, #5a5a5a 75%, #0a0a0a 100%)",
                    }}
                  />
                  <span className="text-[11px] text-faint">
                    190 K cold/high tops → 310 K warm (&quot;windy&quot; style shown; grayscale also available)
                  </span>
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function PipelinePage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-semibold">
        MSG/SEVIRI observation and WRF forecast, end to end
      </h1>
      <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-dim">
        Two independent generation pipelines — a satellite product catalog and a
        forecasted-cloud synthesis — write PNGs and a manifest.json each. This page reads
        neither: every step, filename and formula below is fixed reference content, read
        directly from the actual scripts and data on disk, not fetched live.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Chip text="Region · Pakistan / South Asia" hl />
        <Chip text="Projection · EPSG:3857 (Web Mercator)" hl />
        <Chip text="Bounds · [[20,55],[40,85]] (S,W)–(N,E)" hl />
        <Chip text="Instrument · SEVIRI / MSG-2 (IODC, ~45.5°E)" hl />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-soft bg-elev p-4">
          <div className="text-sm font-semibold text-accent">Observed</div>
          <p className="mt-1 text-xs leading-relaxed text-dim">
            Real MSG/SEVIRI satellite data, decoded from ground-station .nat files. Nothing
            synthetic.
          </p>
        </div>
        <div className="rounded-xl border border-soft bg-elev p-4">
          <div className="text-sm font-semibold text-accent">Forecast</div>
          <p className="mt-1 text-xs leading-relaxed text-dim">
            WRF numerical model output, physically converted into an IR-equivalent brightness
            temperature.
          </p>
        </div>
        <div className="rounded-xl border border-soft bg-elev p-4">
          <div className="text-sm font-semibold text-accent">Catalog / output</div>
          <p className="mt-1 text-xs leading-relaxed text-dim">
            Where a pipeline&apos;s images and manifest.json land, ready for the dashboard to
            read.
          </p>
        </div>
      </div>

      <div className="mt-10">
        <Track
          eyebrow="Pipeline A"
          title="MSG/SEVIRI Product Catalog"
          script={
            <>
              Generated by an external Colab notebook (SatPy) + one authored Word report — feeds{" "}
              <code className="rounded bg-elev-2 px-1 py-0.5">Downloads\msg_products\</code> ·
              powers the Browser, Layers and Pipeline dashboard pages.
            </>
          }
          stages={TRACK_A}
        />
        <div className="ml-6 mt-4 flex flex-wrap items-center gap-2 text-xs text-faint">
          <span>└─ served two ways →</span>
          <span className="rounded-lg border border-soft bg-elev px-3 py-1.5">
            <b className="text-main">Static browser</b> — index.html/app.js/style.css,{" "}
            <code className="rounded bg-elev-2 px-1 py-0.5">python -m http.server</code>
          </span>
          <span className="rounded-lg border border-soft bg-elev px-3 py-1.5">
            <b className="text-main">Next.js dashboard</b> — via a directory junction, no
            duplication
          </span>
        </div>
      </div>

      <div className="mt-12">
        <Track
          eyebrow="Pipeline B"
          title="Forecast Cloud Imagery"
          script={
            <>
              forecast_cloud.py — combines already-downloaded MSG data with freshly-paired WRF
              output ·  feeds{" "}
              <code className="rounded bg-elev-2 px-1 py-0.5">
                Downloads\msg_dashboard\public\forecast_cloud\
              </code>{" "}
              · powers the Forecast dashboard page.
            </>
          }
          stages={TRACK_B}
        />
      </div>

      <div className="mt-12 flex flex-col items-center gap-2">
        <svg width="240" height="46" viewBox="0 0 240 46" fill="none" aria-hidden>
          <path d="M20,2 C20,26 110,20 120,40" stroke="#4da3ff" strokeWidth="2" strokeLinecap="round" />
          <path d="M220,2 C220,26 130,20 120,40" stroke="#4da3ff" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
          <circle cx="120" cy="41" r="4" fill="#4da3ff" />
        </svg>
        <div className="text-[11px] font-semibold uppercase tracking-wide text-faint">
          Both catalogs read, unmodified, by —
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-soft bg-elev p-5 shadow-card">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-soft pb-4">
          <h2 className="text-lg font-semibold">Next.js Dashboard</h2>
          <span className="text-xs text-faint">
            App Router · TypeScript · Tailwind · react-leaflet · client-only, static export
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {PAGES.map((p) => (
            <div key={p.name} className="flex flex-col gap-2 rounded-xl border border-soft bg-elev-2 p-3.5">
              <div className="text-sm font-semibold">{p.name}</div>
              <p className="flex-1 text-xs leading-relaxed text-dim">{p.desc}</p>
              <span
                className={`w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  p.src === "static" ? "bg-elev text-faint" : "bg-accent-soft text-accent"
                }`}
              >
                {p.src}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-soft bg-elev p-4">
          <div className="text-sm font-semibold text-accent">1 · Build</div>
          <p className="mt-1 text-xs text-dim">
            <code className="rounded bg-elev-2 px-1 py-0.5">next build</code>,{" "}
            <code className="rounded bg-elev-2 px-1 py-0.5">output: &apos;export&apos;</code> —
            fully static, no server
          </p>
        </div>
        <div className="rounded-xl border border-soft bg-elev p-4">
          <div className="text-sm font-semibold text-accent">2 · Package</div>
          <p className="mt-1 text-xs text-dim">
            exported <code className="rounded bg-elev-2 px-1 py-0.5">out/</code> uploaded as a
            Pages artifact by GitHub Actions
          </p>
        </div>
        <div className="rounded-xl border border-soft bg-elev p-4">
          <div className="text-sm font-semibold text-accent">3 · Deploy</div>
          <p className="mt-1 text-xs text-dim">
            served from msd-arch.github.io/MSG-SEVIRI-Product-Dashboard
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-dashed border-soft p-4 text-xs leading-relaxed text-dim">
        <b className="text-main">Known gap, by design:</b> msg_products is ~4.8 GB and lives only
        on the local machine (a directory junction, not committed to git), so on the live
        deployed site Browser/Layers show an empty-catalog state while Forecast — whose data is
        small and fully committed — works end to end.
      </div>
    </div>
  );
}
