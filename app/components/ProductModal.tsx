"use client";

import { useEffect } from "react";
import type { ImageEntry, ProductInfo } from "../lib/types";
import { IMAGE_BASE } from "../lib/DataContext";
import { fmtDay, slotLabel } from "../lib/format";

const DOMAINS: { key: keyof NonNullable<ProductInfo["applications"]>; label: string; icon: string }[] = [
  { key: "agriculture", label: "Agriculture", icon: "🌾" },
  { key: "aviation", label: "Aviation", icon: "✈️" },
  { key: "natural_resources", label: "Natural Resources", icon: "🏞️" },
  { key: "disaster", label: "Disaster", icon: "⚠️" },
];

export default function ProductModal({
  image, info, index, total, generated, onClose, onPrev, onNext,
}: {
  image: ImageEntry;
  info: ProductInfo | undefined;
  index: number;
  total: number;
  generated?: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === "ArrowRight") onNext();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, onPrev, onNext]);

  const apps = info?.applications;
  const hasApps = apps && Object.values(apps).some(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Prev / Next */}
      <button
        onClick={onPrev}
        aria-label="Previous"
        className="fixed left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-app bg-elev/80 text-2xl text-main backdrop-blur transition-colors hover:bg-accent hover:text-[#05244a] sm:left-5"
      >‹</button>
      <button
        onClick={onNext}
        aria-label="Next"
        className="fixed right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-app bg-elev/80 text-2xl text-main backdrop-blur transition-colors hover:bg-accent hover:text-[#05244a] sm:right-5"
      >›</button>

      <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-app bg-elev shadow-card">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-app bg-elev-2/80 text-main backdrop-blur transition-colors hover:bg-accent hover:text-[#05244a]"
        >✕</button>

        <div className="grid gap-0 overflow-y-auto md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* Image */}
          <div className="flex items-center justify-center bg-[#05080e] p-3">
            <img
              src={`${IMAGE_BASE}/${image.file}`}
              alt={`${image.label} — ${fmtDay(image.date)} ${slotLabel(image.slot)}`}
              className="max-h-[45vh] w-full rounded-lg object-contain md:max-h-[80vh]"
            />
          </div>

          {/* Details */}
          <div className="flex flex-col gap-4 p-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold leading-tight">{info?.label ?? image.label}</h2>
                {generated && (
                  <span className="rounded-full border border-soft bg-elev-2 px-2 py-0.5 text-[11px] text-faint">
                    Generated {generated.slice(0, 10)}
                  </span>
                )}
              </div>
              <p className="tnum mt-1 text-sm text-dim">
                {fmtDay(image.date)} · {slotLabel(image.slot)}
              </p>
              <span className="mt-2 inline-block rounded-full border border-soft bg-elev-2 px-2.5 py-0.5 text-[11px] uppercase tracking-wide text-faint">
                {image.group}
              </span>
            </div>

            {/* Metadata line */}
            {info && (info.band_recipe || info.resolution || info.availability) && (
              <div className="grid grid-cols-1 gap-2 rounded-xl border border-soft bg-elev-2 p-3 text-sm sm:grid-cols-3">
                <Meta label="Band / recipe" value={info.band_recipe} mono />
                <Meta label="Resolution" value={info.resolution} />
                <Meta label="Availability" value={info.availability} />
              </div>
            )}

            {/* Description */}
            {info?.description ? (
              <p className="text-sm leading-relaxed text-dim">{info.description}</p>
            ) : (
              <p className="text-sm leading-relaxed text-faint">
                Standard SatDump/SatPy composite — see the report for interpretation.
              </p>
            )}

            {/* Applications */}
            {hasApps && (
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">
                  Applications by domain
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {DOMAINS.map((d) => {
                    const text = apps?.[d.key];
                    if (!text) return null;
                    return (
                      <div key={d.key} className="rounded-xl border border-soft bg-elev-2 p-3">
                        <div className="mb-1 flex items-center gap-1.5 text-sm font-semibold">
                          <span aria-hidden>{d.icon}</span>{d.label}
                        </div>
                        <p className="text-xs leading-relaxed text-dim">{text}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="tnum mt-auto pt-1 text-xs text-faint">
              {index + 1} / {total} in current view
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Meta({ label, value, mono }: { label: string; value?: string; mono?: boolean }) {
  if (!value) return null;
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-faint">{label}</div>
      <div className={`text-main ${mono ? "font-mono text-xs" : ""}`}>{value}</div>
    </div>
  );
}
