"use client";

import type { Manifest } from "../lib/types";
import { useGroupedProducts } from "../lib/DataContext";
import { fmtDay, fmtUTC, fmtPKT } from "../lib/format";

export function DaySelect({
  manifest, value, onChange, allowAll = true,
}: {
  manifest: Manifest;
  value: string;
  onChange: (v: string) => void;
  allowAll?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-faint">Day</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-[170px] rounded-lg border border-app bg-elev px-3 py-2 text-sm text-main outline-none focus:border-accent"
      >
        {allowAll && <option value="all">All days</option>}
        {manifest.days.map((d) => (
          <option key={d} value={d}>{fmtDay(d)}</option>
        ))}
      </select>
    </label>
  );
}

export function SlotPills({
  manifest, value, onChange, allowAll = true,
}: {
  manifest: Manifest;
  value: string;
  onChange: (v: string) => void;
  allowAll?: boolean;
}) {
  const opts = allowAll ? ["all", ...manifest.slots] : manifest.slots;
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-faint">
        Time slot <span className="normal-case text-faint">· UTC (PKT = UTC+5)</span>
      </span>
      <div className="flex flex-wrap gap-1.5">
        {opts.map((s) => {
          const active = s === value;
          return (
            <button
              key={s}
              onClick={() => onChange(s)}
              className={`tnum whitespace-nowrap rounded-lg border px-2.5 py-2 text-sm transition-colors ${
                active
                  ? "border-accent bg-accent font-semibold text-[#05244a]"
                  : "border-app bg-elev text-dim hover:border-accent hover:text-main"
              }`}
            >
              {s === "all" ? (
                "All slots"
              ) : (
                <>
                  {fmtUTC(s)} UTC{" "}
                  <span className={active ? "opacity-80" : "opacity-70"}>
                    ({fmtPKT(s)} PKT)
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ProductSelect({
  manifest, value, onChange,
}: {
  manifest: Manifest;
  value: string;
  onChange: (v: string) => void;
}) {
  const grouped = useGroupedProducts(manifest);
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-faint">Product</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-[220px] rounded-lg border border-app bg-elev px-3 py-2 text-sm text-main outline-none focus:border-accent"
      >
        <option value="all">All products</option>
        {grouped.map((g) => (
          <optgroup key={g.group} label={g.group}>
            {g.products.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
