"use client";

import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import {
  GeoJSON,
  MapContainer,
  Marker,
  TileLayer,
  Tooltip,
  ZoomControl,
  useMap,
} from "react-leaflet";
import type { GeoJsonObject } from "geojson";

import { JOINVILLE_CENTER } from "@/lib/constants";
import { getCategoryMeta } from "@/lib/format";
import type { Occurrence } from "@/lib/types";

const markerInitials: Record<Occurrence["category"], string> = {
  flooding: "AL",
  pothole: "BU",
  fallen_tree: "AR",
  lighting: "IL",
  road_block: "VI",
  landslide: "DE",
  other: "OU",
};

function createMarkerIcon(occurrence: Occurrence, selected: boolean): L.DivIcon {
  const category = getCategoryMeta(occurrence.category);
  return L.divIcon({
    className: "",
    html: `<span class="civisense-marker" data-selected="${selected}" style="background:${category.color}"><span>${markerInitials[occurrence.category]}</span></span>`,
    iconSize: [36, 36],
    iconAnchor: [18, 34],
    tooltipAnchor: [0, -28],
  });
}

function MapViewport({ occurrences, selectedId }: { occurrences: Occurrence[]; selectedId: string | null }) {
  const map = useMap();

  useEffect(() => {
    window.setTimeout(() => map.invalidateSize(), 0);
    const selected = occurrences.find((item) => item.id === selectedId);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (selected) {
      map.flyTo([selected.latitude, selected.longitude], 15, {
        animate: !reducedMotion,
        duration: reducedMotion ? 0 : 0.55,
      });
      return;
    }

    if (occurrences.length === 0) {
      map.setView([JOINVILLE_CENTER.latitude, JOINVILLE_CENTER.longitude], 12, {
        animate: false,
      });
      return;
    }

    const bounds = L.latLngBounds(
      occurrences.map((item) => [item.latitude, item.longitude] as [number, number]),
    );
    map.fitBounds(bounds, { padding: [42, 42], maxZoom: 14, animate: false });
  }, [map, occurrences, selectedId]);

  return null;
}

interface OccurrenceMapProps {
  occurrences: Occurrence[];
  selectedId: string | null;
  showBoundaries: boolean;
  onSelect: (id: string) => void;
}

type BoundaryState = "idle" | "loading" | "ready" | "error";

export default function OccurrenceMap({
  occurrences,
  selectedId,
  showBoundaries,
  onSelect,
}: OccurrenceMapProps) {
  const [boundaries, setBoundaries] = useState<GeoJsonObject | null>(null);
  const [boundaryState, setBoundaryState] = useState<BoundaryState>("idle");
  const icons = useMemo(
    () => new Map(occurrences.map((item) => [item.id, createMarkerIcon(item, item.id === selectedId)])),
    [occurrences, selectedId],
  );

  useEffect(() => {
    if (!showBoundaries || boundaries) return;

    const controller = new AbortController();
    setBoundaryState("loading");
    void fetch("/api/neighborhoods", {
      signal: controller.signal,
      headers: { Accept: "application/geo+json, application/json" },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Limites indisponíveis.");
        const data = (await response.json()) as GeoJsonObject;
        setBoundaries(data);
        setBoundaryState("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setBoundaryState("error");
      });

    return () => controller.abort();
  }, [boundaries, showBoundaries]);

  return (
    <div className="relative">
      <MapContainer
        center={[JOINVILLE_CENTER.latitude, JOINVILLE_CENTER.longitude]}
        zoom={12}
        zoomControl={false}
        scrollWheelZoom
        className="h-[32rem] w-full lg:h-[42rem]"
        aria-label="Mapa interativo das ocorrências filtradas em Joinville"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {showBoundaries && boundaries ? (
          <GeoJSON
            data={boundaries}
            interactive={false}
            style={{
              color: "#075985",
              fillColor: "#38bdf8",
              fillOpacity: 0.035,
              opacity: 0.58,
              weight: 1.2,
            }}
          />
        ) : null}
        <ZoomControl position="bottomright" />
        <MapViewport occurrences={occurrences} selectedId={selectedId} />
        {occurrences.map((occurrence) => (
          <Marker
            key={occurrence.id}
            position={[occurrence.latitude, occurrence.longitude]}
            icon={icons.get(occurrence.id) ?? createMarkerIcon(occurrence, false)}
            keyboard
            riseOnHover
            title={`${getCategoryMeta(occurrence.category).label}: ${occurrence.title}`}
            alt={`Ocorrência de ${getCategoryMeta(occurrence.category).label} no bairro ${occurrence.neighborhood}`}
            eventHandlers={{ click: () => onSelect(occurrence.id) }}
          >
            <Tooltip direction="top" opacity={0.96}>
              <strong>{occurrence.title}</strong>
              <br />
              {occurrence.neighborhood}
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>
      {showBoundaries && boundaryState === "loading" ? (
        <p className="absolute left-3 top-3 z-[20] rounded-lg bg-surface/95 px-3 py-2 text-xs font-semibold text-muted shadow-card" role="status">
          Carregando limites oficiais…
        </p>
      ) : null}
      {showBoundaries && boundaryState === "error" ? (
        <p className="absolute left-3 top-3 z-[20] max-w-64 rounded-lg bg-surface/95 px-3 py-2 text-xs font-semibold text-warning shadow-card" role="status">
          Limites oficiais indisponíveis. As ocorrências continuam acessíveis.
        </p>
      ) : null}
    </div>
  );
}
