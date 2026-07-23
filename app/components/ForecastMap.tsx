"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, ImageOverlay, ZoomControl, useMap } from "react-leaflet";
import { useEffect } from "react";
import type { LatLngBoundsExpression } from "leaflet";

/** Fit the map to the ROI once on mount. */
function FitBounds({ bounds }: { bounds: LatLngBoundsExpression }) {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(bounds);
  }, [map, bounds]);
  return null;
}

/**
 * Single georeferenced IR overlay. The frame changes by swapping the overlay's
 * `url` (react-leaflet calls layer.setUrl under the hood) rather than
 * adding/removing layers — so an already-preloaded PNG appears without a flash.
 */
export default function ForecastMap({
  bounds, url, opacity,
}: {
  bounds: [[number, number], [number, number]];
  url: string;
  opacity: number;
}) {
  return (
    <MapContainer
      bounds={bounds}
      className="h-full w-full"
      zoomControl={false}
      attributionControl
    >
      {/* Top-left is reserved for the floating title card. */}
      <ZoomControl position="topright" />
      <FitBounds bounds={bounds} />

      {/* CARTO dark basemap (matches the Layers map) */}
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://carto.com/">CARTO</a> · &copy; OpenStreetMap contributors'
        subdomains="abcd"
        maxZoom={19}
      />

      {/* The IR frame. Shared ROI bounds -> observed & forecast align exactly. */}
      <ImageOverlay url={url} bounds={bounds} opacity={opacity} zIndex={300} />

      {/* Coastline / labels on top */}
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
        maxZoom={19}
        zIndex={650}
      />
    </MapContainer>
  );
}
