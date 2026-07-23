export interface ImageEntry {
  date: string;    // YYYYMMDD
  slot: string;    // HHMM (UTC)
  product: string; // product id
  label: string;   // friendly label
  group: string;   // group name
  file: string;    // MSG_<date>_<slot>_<product>.png
}

export interface ProductMeta {
  label: string;
  group: string;
}

export interface Manifest {
  generated: string;
  source: string;
  projection: string;
  bounds: [[number, number], [number, number]]; // [[S,W],[N,E]]
  region: { west: number; south: number; east: number; north: number };
  days: string[];
  slots: string[];
  products: string[];
  product_meta: Record<string, ProductMeta>;
  count: number;
  images: ImageEntry[];
}

export interface ProductApplications {
  agriculture?: string;
  aviation?: string;
  natural_resources?: string;
  disaster?: string;
}

export interface ProductInfo {
  label: string;
  band_recipe?: string;
  resolution?: string;
  availability?: string;
  description?: string;
  applications?: ProductApplications;
}

export type ProductInfoMap = Record<string, ProductInfo>;
