"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, ImageOverlay, useMap } from "react-leaflet";
import { useEffect } from "react";
import type { LatLngBoundsExpression } from "leaflet";
import { IMAGE_BASE } from "../lib/DataContext";

export interface LoadedLayer {
  id: string;
  product: string;
  label: string;
  group: string;
  file: string;
  visible: boolean;
  opacity: number;
}

/** Fit the map to the ROI once on mount. */
function FitBounds({ bounds }: { bounds: LatLngBoundsExpression }) {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(bounds);
  }, [map, bounds]);
  return null;
}

export default function LayersMap({
  bounds, layers, soloId,
}: {
  bounds: [[number, number], [number, number]];
  layers: LoadedLayer[];      // bottom-to-top draw order
  soloId: string | null;
}) {
  return (
    <MapContainer
      bounds={bounds}
      className="h-full w-full"
      zoomControl
      attributionControl
    >
      <FitBounds bounds={bounds} />

      {/* CARTO dark basemap */}
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://carto.com/">CARTO</a> · &copy; OpenStreetMap contributors'
        subdomains="abcd"
        maxZoom={19}
      />

      {/* Product overlays (share the ROI bounds → align exactly) */}
      {layers.map((layer, i) => {
        const shown = soloId ? layer.id === soloId : layer.visible;
        if (!shown) return null;
        return (
          <ImageOverlay
            key={layer.id}
            url={`${IMAGE_BASE}/${layer.file}`}
            bounds={bounds}
            opacity={layer.opacity}
            zIndex={200 + i}
          />
        );
      })}

      {/* Coastline / labels overlay on top */}
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
        maxZoom={19}
        zIndex={650}
      />
    </MapContainer>
  );
}
