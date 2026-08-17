"use client";

import { useEffect, useMemo, useState } from "react";
import { useData, IMAGE_BASE } from "./lib/DataContext";
import { fmtDay, slotLabel } from "./lib/format";
import type { ImageEntry } from "./lib/types";
import { DaySelect, SlotPills, ProductSelect } from "./components/Filters";
import { LoadingState, ErrorState, EmptyState } from "./components/States";
import ProductModal from "./components/ProductModal";

export default function BrowserPage() {
  const { manifest, productInfo, loading, error, productOrder } = useData();

  const [day, setDay] = useState<string>("all");
  const [slot, setSlot] = useState<string>("all");
  const [product, setProduct] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [modalIndex, setModalIndex] = useState<number | null>(null);

  // Default view once manifest arrives: first day + first slot + all products.
  const [initialized, setInitialized] = useState(false);
  useEffect(() => {
    if (manifest && !initialized) {
      setDay(manifest.days[0] ?? "all");
      setSlot(manifest.slots[0] ?? "all");
      setProduct("all");
      setInitialized(true);
    }
  }, [manifest, initialized]);

  const filtered = useMemo<ImageEntry[]>(() => {
    if (!manifest) return [];
    const q = search.trim().toLowerCase();
    const list = manifest.images.filter(
      (img) =>
        (day === "all" || img.date === day) &&
        (slot === "all" || img.slot === slot) &&
        (product === "all" || img.product === product) &&
        (!q || img.label.toLowerCase().includes(q) || img.product.toLowerCase().includes(q)),
    );
    list.sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        a.slot.localeCompare(b.slot) ||
        (productOrder.get(a.product)! - productOrder.get(b.product)!),
    );
    return list;
  }, [manifest, day, slot, product, search, productOrder]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  if (!manifest) return null;

  const reset = () => {
    setDay(manifest.days[0] ?? "all");
    setSlot(manifest.slots[0] ?? "all");
    setProduct("all");
    setSearch("");
  };

  return (
    <>
      {/* Intro header */}
      <section className="mx-auto max-w-[1600px] px-4 pt-6 sm:px-6">
        <h1 className="text-2xl font-semibold">Product Browser</h1>
        <p className="mt-1 text-sm text-dim">
          {manifest.days.length} days · {manifest.slots.length} slots ·{" "}
          {manifest.products.length} products · {manifest.count} images over the
          Pakistan / South-Asia region ({manifest.region.west}–{manifest.region.east}°E,{" "}
          {manifest.region.south}–{manifest.region.north}°N).{" "}
          {manifest.source && (
            <a
              href={manifest.source}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              Source ↗
            </a>
          )}
        </p>
      </section>

      {/* Sticky filter bar */}
      <div className="sticky top-[57px] z-20 mt-4 border-y border-soft bg-app/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-end gap-4 px-4 py-3 sm:px-6">
          <DaySelect manifest={manifest} value={day} onChange={setDay} />
          <SlotPills manifest={manifest} value={slot} onChange={setSlot} />
          <ProductSelect manifest={manifest} value={product} onChange={setProduct} />
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-faint">Search</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products…"
              className="min-w-[180px] rounded-lg border border-app bg-elev px-3 py-2 text-sm text-main outline-none placeholder:text-faint focus:border-accent"
            />
          </label>
          <div className="ml-auto flex items-center gap-3">
            <span className="tnum whitespace-nowrap text-sm text-dim">
              <strong className="text-main">{filtered.length}</strong>{" "}
              image{filtered.length === 1 ? "" : "s"}
            </span>
            <button
              onClick={reset}
              className="rounded-lg border border-app bg-elev-2 px-3 py-2 text-sm text-dim transition-colors hover:text-main"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Gallery */}
      <section className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
        {filtered.length === 0 ? (
          <EmptyState onReset={reset} />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((img, i) => (
              <button
                key={img.file}
                onClick={() => setModalIndex(i)}
                className="group flex flex-col overflow-hidden rounded-xl border border-soft bg-elev text-left transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-card"
              >
                <div className="aspect-[3/2] overflow-hidden bg-[#05080e]">
                  <img
                    loading="lazy"
                    src={`${IMAGE_BASE}/${img.file}`}
                    alt={img.label}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-3">
                  <h3 className="text-sm font-semibold leading-snug">{img.label}</h3>
                  <p className="tnum mt-1 text-xs text-dim">
                    {fmtDay(img.date)} · {slotLabel(img.slot)}
                  </p>
                  <span className="mt-2 inline-block rounded-full border border-soft bg-elev-2 px-2 py-0.5 text-[10px] uppercase tracking-wide text-faint">
                    {img.group}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {modalIndex !== null && filtered[modalIndex] && (
        <ProductModal
          image={filtered[modalIndex]}
          info={productInfo[filtered[modalIndex].product]}
          index={modalIndex}
          total={filtered.length}
          generated={manifest.generated}
          onClose={() => setModalIndex(null)}
          onPrev={() => setModalIndex((i) => (i! - 1 + filtered.length) % filtered.length)}
          onNext={() => setModalIndex((i) => (i! + 1) % filtered.length)}
        />
      )}
    </>
  );
}
