"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useData } from "../lib/DataContext";
import { fmtDay, slotLabel, groupRank } from "../lib/format";
import { DaySelect, SlotPills } from "../components/Filters";
import { LoadingState, ErrorState } from "../components/States";
import type { LoadedLayer } from "../components/LayersMap";

// Leaflet must not run during SSR.
const LayersMap = dynamic(() => import("../components/LayersMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#05080e] text-dim">
      <div className="spinner" aria-hidden />
    </div>
  ),
});

let counter = 0;
const nextId = () => `layer-${++counter}`;

export default function LayersPage() {
  const { manifest, loading, error } = useData();

  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [layers, setLayers] = useState<LoadedLayer[]>([]); // bottom-to-top
  const [soloId, setSoloId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  // Default day/slot.
  useEffect(() => {
    if (manifest && !day) {
      setDay(manifest.days[0] ?? "");
      setSlot(manifest.slots[0] ?? "");
    }
  }, [manifest, day]);

  // Fast lookup of a product's file for a given date+slot.
  const fileIndex = useMemo(() => {
    const map = new Map<string, string>();
    manifest?.images.forEach((img) =>
      map.set(`${img.date}_${img.slot}_${img.product}`, img.file),
    );
    return map;
  }, [manifest]);

  const findFile = (d: string, s: string, product: string) =>
    fileIndex.get(`${d}_${s}_${product}`);

  // Products available for the chosen day+slot, grouped.
  const available = useMemo(() => {
    if (!manifest || !day || !slot) return [];
    const imgs = manifest.images.filter((i) => i.date === day && i.slot === slot);
    const groups = new Map<string, { product: string; label: string; group: string; file: string }[]>();
    for (const i of imgs) {
      if (!groups.has(i.group)) groups.set(i.group, []);
      groups.get(i.group)!.push({ product: i.product, label: i.label, group: i.group, file: i.file });
    }
    return [...groups.entries()]
      .sort((a, b) => groupRank(a[0]) - groupRank(b[0]))
      .map(([group, products]) => ({ group, products }));
  }, [manifest, day, slot]);

  // Search filters within each group; groups that end up empty are hidden entirely.
  const filteredAvailable = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return available;
    return available
      .map((g) => ({
        group: g.group,
        products: g.products.filter(
          (p) => p.label.toLowerCase().includes(q) || p.product.toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.products.length > 0);
  }, [available, search]);

  // When day/slot changes, re-resolve each loaded layer to the new time (drop missing).
  const changeDay = (d: string) => { setDay(d); reResolve(d, slot); };
  const changeSlot = (s: string) => { setSlot(s); reResolve(day, s); };
  const reResolve = (d: string, s: string) => {
    setLayers((prev) =>
      prev
        .map((l) => {
          const f = findFile(d, s, l.product);
          return f ? { ...l, file: f } : null;
        })
        .filter((l): l is LoadedLayer => l !== null),
    );
  };

  const addLayer = (product: string, label: string, group: string, file: string) => {
    if (layers.some((l) => l.product === product)) return; // already loaded
    setLayers((prev) => [
      ...prev,
      { id: nextId(), product, label, group, file, visible: true, opacity: 1 },
    ]);
  };

  const removeLayer = (id: string) => {
    setLayers((prev) => prev.filter((l) => l.id !== id));
    setSoloId((s) => (s === id ? null : s));
  };
  const toggleLayer = (product: string, label: string, group: string, file: string) => {
    const existing = layers.find((l) => l.product === product);
    if (existing) {
      removeLayer(existing.id);
    } else {
      addLayer(product, label, group, file);
    }
  };
  const toggleVisible = (id: string) =>
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l)));
  const setOpacity = (id: string, opacity: number) =>
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, opacity } : l)));
  const move = (id: string, dir: -1 | 1) =>
    setLayers((prev) => {
      const i = prev.findIndex((l) => l.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const copy = [...prev];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  if (!manifest) return null;

  const topLayer = soloId
    ? layers.find((l) => l.id === soloId)
    : [...layers].reverse().find((l) => l.visible);

  const loadedProducts = new Set(layers.map((l) => l.product));

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-semibold">Layers Map</h1>
      <p className="mt-1 text-sm text-dim">
        EUMETView-style overlay comparison. Pick a day &amp; slot, then stack product
        overlays — they share the ROI bounds so they align exactly.
      </p>

      {/* Day + slot controls */}
      <div className="mt-4 flex flex-wrap items-end gap-4 rounded-xl border border-soft bg-elev p-3">
        <DaySelect manifest={manifest} value={day} onChange={changeDay} allowAll={false} />
        <SlotPills manifest={manifest} value={slot} onChange={changeSlot} allowAll={false} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* Left panel */}
        <div className="flex max-h-[75vh] flex-col gap-4 overflow-y-auto lg:max-h-[78vh]">
          {/* Loaded layers stack (top of z-order shown first) */}
          <div className="rounded-xl border border-soft bg-elev p-3">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Loaded layers</h2>
              <span className="text-xs text-faint">{layers.length} stacked</span>
            </div>
            {layers.length === 0 ? (
              <p className="py-3 text-center text-xs text-faint">
                No layers yet — add products below.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {[...layers].map((_, idx) => layers[layers.length - 1 - idx]).map((l) => {
                  const isSolo = soloId === l.id;
                  const dimmed = soloId && !isSolo;
                  return (
                    <li
                      key={l.id}
                      className={`rounded-lg border p-2 transition-opacity ${
                        isSolo ? "border-accent" : "border-soft"
                      } bg-elev-2 ${dimmed ? "opacity-40" : ""}`}
                    >
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => toggleVisible(l.id)}
                          title={l.visible ? "Hide" : "Show"}
                          className="text-sm"
                          aria-label="Toggle visibility"
                        >
                          {l.visible ? "👁️" : "🚫"}
                        </button>
                        <span className="flex-1 truncate text-xs font-medium" title={l.label}>
                          {l.label}
                        </span>
                        <div className="flex items-center gap-0.5">
                          <IconBtn onClick={() => move(l.id, 1)} title="Move up (draw on top)">↑</IconBtn>
                          <IconBtn onClick={() => move(l.id, -1)} title="Move down">↓</IconBtn>
                          <IconBtn
                            onClick={() => setSoloId(isSolo ? null : l.id)}
                            title="Solo"
                            active={isSolo}
                          >S</IconBtn>
                          <IconBtn onClick={() => removeLayer(l.id)} title="Remove" danger>✕</IconBtn>
                        </div>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={l.opacity}
                          onChange={(e) => setOpacity(l.id, Number(e.target.value))}
                          className="h-1 flex-1"
                          aria-label="Opacity"
                        />
                        <span className="tnum w-9 text-right text-[11px] text-faint">
                          {Math.round(l.opacity * 100)}%
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Available products */}
          <div className="rounded-xl border border-soft bg-elev p-3">
            <h2 className="mb-2 text-sm font-semibold">
              Available products{" "}
              <span className="text-xs font-normal text-faint">
                · {fmtDay(day)} {slot && slotLabel(slot)}
              </span>
            </h2>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products…"
              className="mb-3 w-full rounded-lg border border-app bg-elev-2 px-3 py-1.5 text-xs text-main outline-none placeholder:text-faint focus:border-accent"
            />
            {filteredAvailable.length === 0 ? (
              <p className="py-3 text-center text-xs text-faint">No products match &quot;{search}&quot;.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredAvailable.map((g) => (
                  <div key={g.group}>
                    <div className="mb-1 text-[11px] uppercase tracking-wide text-faint">{g.group}</div>
                    <ul className="flex flex-col gap-1">
                      {g.products.map((p) => {
                        const added = loadedProducts.has(p.product);
                        return (
                          <li key={p.product} className="flex items-center gap-2">
                            <span className="flex-1 truncate text-xs" title={p.label}>{p.label}</span>
                            <button
                              onClick={() => toggleLayer(p.product, p.label, p.group, p.file)}
                              role="switch"
                              aria-checked={added}
                              title={added ? "Remove from map" : "Add to map"}
                              className={`rounded-md border px-2 py-1 text-[11px] transition-colors ${
                                added
                                  ? "border-accent bg-accent text-[#05244a] hover:opacity-80"
                                  : "border-accent text-accent hover:bg-accent hover:text-[#05244a]"
                              }`}
                            >
                              {added ? "✓ On" : "+ Add"}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Map */}
        <div className="relative h-[75vh] overflow-hidden rounded-xl border border-soft lg:h-[78vh]">
          <LayersMap bounds={manifest.bounds} layers={layers} soloId={soloId} />
          {topLayer && (
            <div className="pointer-events-none absolute bottom-3 left-3 z-[500] rounded-lg border border-app bg-app/80 px-3 py-1.5 text-xs backdrop-blur">
              <span className="text-faint">Top layer:</span>{" "}
              <span className="font-semibold">{topLayer.label}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function IconBtn({
  children, onClick, title, active, danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  active?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex h-6 w-6 items-center justify-center rounded border text-xs transition-colors ${
        active
          ? "border-accent bg-accent text-[#05244a]"
          : danger
          ? "border-soft text-dim hover:border-red-400 hover:text-red-300"
          : "border-soft text-dim hover:border-accent hover:text-main"
      }`}
    >
      {children}
    </button>
  );
}
