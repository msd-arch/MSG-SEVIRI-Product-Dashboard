"use client";

const GLOSSARY: { term: string; def: string }[] = [
  {
    term: "MSG-2 (Meteosat-9)",
    def: "A Meteosat Second Generation geostationary satellite operated by EUMETSAT. Positioned over the Indian Ocean it provides the imagery used here.",
  },
  {
    term: "SEVIRI",
    def: "Spinning Enhanced Visible and InfraRed Imager — the main MSG instrument. 12 spectral channels, imaging the full disk every 15 minutes at up to 1 km (HRV) / 3 km resolution.",
  },
  {
    term: "IODC disk",
    def: "Indian Ocean Data Coverage — the MSG service position (~45.5°E) whose full-disk view covers Africa, the Middle East and South Asia, including this ROI.",
  },
  {
    term: "Terminator / twilight",
    def: "The moving line between day and night. Solar (visible) channels and day-only RGB composites are meaningful only on the sunlit side of the terminator.",
  },
  {
    term: "Single channel",
    def: "A greyscale image from one SEVIRI band (e.g. IR 10.8 µm). Values map directly to reflectance or brightness temperature.",
  },
  {
    term: "RGB composite",
    def: "A false-colour image built by assigning three channels (or channel differences) to red, green and blue. Tuned to make a specific feature — dust, convection, fog — stand out.",
  },
  {
    term: "Web Mercator (EPSG:3857)",
    def: "The projection used by web maps. Every product here is reprojected to it over the shared ROI, so overlays align pixel-for-pixel on the Layers map.",
  },
  {
    term: "PKT",
    def: "Pakistan Standard Time = UTC + 5. Slot labels show both UTC and PKT so local timing is immediate.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-semibold">About &amp; Glossary</h1>
      <p className="mt-1 text-sm text-dim">
        A dashboard for exploring MSG/SEVIRI satellite products over the Pakistan /
        South-Asia region — browse individual products, overlay composites on a map, and
        see how the data was produced. Everything is static and driven by the manifest.
      </p>

      <dl className="mt-6 flex flex-col gap-3">
        {GLOSSARY.map((g) => (
          <div key={g.term} className="rounded-xl border border-soft bg-elev p-4">
            <dt className="text-sm font-semibold text-accent">{g.term}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-dim">{g.def}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
