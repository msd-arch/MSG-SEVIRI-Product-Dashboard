# MSG/SEVIRI Product Dashboard

A static, client-only Next.js dashboard for browsing, overlaying and understanding
MSG/SEVIRI satellite products over the Pakistan / South-Asia region. Everything is driven
by the data files in `public/msg_products/` — no backend.

## Sections
- **Browser** (home) — filter by day / time-slot / product (filters combine, live count),
  responsive lazy-loaded card grid. Click any image for the rich product modal.
- **Product modal** — large image, band/recipe, resolution, availability, description, and
  a 2×2 grid of four-domain applications (Agriculture · Aviation · Natural Resources ·
  Disaster). Prev/next through the filtered set; Esc / click-outside to close. Products
  missing from `product_info.json` fall back to a generic line — no crash.
- **Layers** — an EUMETView-style Leaflet map (Web Mercator). Pick a day + slot, then add
  product overlays that align exactly on the ROI. Each loaded layer has a visibility
  toggle, opacity slider, solo, remove and reorder (draw order). Changing the time swaps
  every stacked layer to the new slot.
- **Pipeline** — a horizontal step diagram of the processing chain plus stat cards with
  real counts pulled live from the manifest.
- **About** — a short glossary (MSG-2, SEVIRI, IODC disk, terminator, channel vs RGB, …).

## Run it
```bash
npm install
npm run dev
```
Open http://localhost:3000.

> The Layers basemap uses CARTO tiles, so that map needs internet for the background
> (the product overlays themselves are local). The rest of the app works offline.

## Data
All data lives in `public/msg_products/`:
- `manifest.json` — catalog of every PNG (days, slots, products, labels, shared `bounds`).
- `product_info.json` — per-product descriptions + four-domain applications (optional per
  product; the UI falls back gracefully when an entry is missing).
- `MSG_<YYYYMMDD>_<HHMM>_<product>.png` — the product images.

In this checkout `public/msg_products` is a **directory junction** to the notebook export
folder, so the ~1.5 GB of images are referenced in place rather than copied.

## Refreshing the data
Drop a new export into `public/msg_products/` (replace `manifest.json`, `product_info.json`
and the PNGs). The site re-reads the manifest on every load — nothing is hardcoded, so new
days / slots / products appear automatically.

## Stack
Next.js 15 (App Router) · TypeScript · Tailwind CSS · react-leaflet / Leaflet. Client-side
only; the manifest and images are fetched at runtime from `public/`.
