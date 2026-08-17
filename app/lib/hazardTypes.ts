export interface CityRef {
  name_en: string;
  name_ur: string;
  lat: number;
  lon: number;
}

export interface HazardAlert {
  date: string;
  slot: string; // HHMM, "all" (daily summary), or "trend" (multi-day)
  stamp: string;
  city_en: string;
  city_ur: string;
  lat: number;
  lon: number;
  category: "fast" | "slow";
  hazard: string;
  flag: boolean;
  confidence: number;
  message_en: string;
  message_ur: string;
  source: string;
}

export interface DroughtTrend {
  region_en: string;
  region_ur: string;
  bbox: [number, number, number, number];
  category: "slow";
  hazard: "drought";
  flag: boolean;
  confidence: number;
  message_en: string;
  message_ur: string;
  source: string;
  series: { date: string; ndvi: number }[];
}

export interface HazardsData {
  generated: string;
  data_quality: { msg: string; wrf: string };
  cities: CityRef[];
  days: string[];
  alerts: HazardAlert[];
  trends: DroughtTrend[];
  stubbed: string[];
}

export interface MtgChannelInfo {
  status: "ok" | "empty" | "failed";
  file?: string;
  label?: string;
  range?: [number, number];
  error?: string;
}

export interface MtgProductInfo {
  status: "ok" | "empty" | "skipped" | "failed";
  file?: string;
  label?: string;
  range?: [number, number];
  reason?: string;
}

export interface MtgScan {
  scan_id: string;
  valid: string;
  status: "demo" | "failed" | "missing";
  n_chunks?: number;
  bounds?: [[number, number], [number, number]];
  channels: Record<string, MtgChannelInfo>;
  products: Record<string, MtgProductInfo>;
}

export interface MtgManifest {
  generated: string;
  note: string;
  bounds: [[number, number], [number, number]];
  reader: string;
  channels_available: string[];
  scans: MtgScan[];
}
