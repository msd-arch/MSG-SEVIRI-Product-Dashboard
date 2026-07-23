"use client";

import {
  createContext, useContext, useEffect, useMemo, useState, ReactNode,
} from "react";
import type { Manifest, ProductInfoMap } from "./types";
import { groupRank } from "./format";

interface DataState {
  manifest: Manifest | null;
  productInfo: ProductInfoMap;
  loading: boolean;
  error: string | null;
  /** product id -> index in manifest.products (for stable sorting) */
  productOrder: Map<string, number>;
}

const DataCtx = createContext<DataState | null>(null);

// process.env.NEXT_PUBLIC_BASE_PATH is inlined at build time (empty locally;
// '/<repo-name>' when built by the GitHub Pages workflow) so plain fetch()
// calls resolve correctly under a project-site subpath, matching next.config's
// `basePath` (which only auto-prefixes routing/asset URLs, not raw fetches).
const BASE = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/msg_products`;

export function DataProvider({ children }: { children: ReactNode }) {
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [productInfo, setProductInfo] = useState<ProductInfoMap>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${BASE}/manifest.json`, { cache: "no-store" });
        if (!res.ok) throw new Error(`manifest.json — HTTP ${res.status}`);
        const m: Manifest = await res.json();

        // product_info is optional; a missing/failed file just means no rich detail.
        let info: ProductInfoMap = {};
        try {
          const pres = await fetch(`${BASE}/product_info.json`, { cache: "no-store" });
          if (pres.ok) info = await pres.json();
        } catch {
          /* fall back to empty */
        }

        if (!cancelled) {
          setManifest(m);
          setProductInfo(info);
          setLoading(false);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : String(e));
          setLoading(false);
        }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const productOrder = useMemo(() => {
    const map = new Map<string, number>();
    manifest?.products.forEach((p, i) => map.set(p, i));
    return map;
  }, [manifest]);

  const value = useMemo<DataState>(
    () => ({ manifest, productInfo, loading, error, productOrder }),
    [manifest, productInfo, loading, error, productOrder],
  );

  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}

export function useData(): DataState {
  const ctx = useContext(DataCtx);
  if (!ctx) throw new Error("useData must be used within <DataProvider>");
  return ctx;
}

/** Products grouped by their meta.group, in display order, with friendly labels. */
export function useGroupedProducts(manifest: Manifest | null) {
  return useMemo(() => {
    if (!manifest) return [] as { group: string; products: { id: string; label: string }[] }[];
    const groups = new Map<string, { id: string; label: string }[]>();
    for (const id of manifest.products) {
      const meta = manifest.product_meta[id];
      const group = meta?.group ?? "Other";
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group)!.push({ id, label: meta?.label ?? id });
    }
    return [...groups.entries()]
      .sort((a, b) => groupRank(a[0]) - groupRank(b[0]))
      .map(([group, products]) => ({ group, products }));
  }, [manifest]);
}

export const IMAGE_BASE = BASE;
