"use client";

import { useEffect, useMemo } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  Tooltip,
  ZoomControl,
  useMap,
} from "react-leaflet";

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
  onSelect: (id: string) => void;
}

export default function OccurrenceMap({ occurrences, selectedId, onSelect }: OccurrenceMapProps) {
  const icons = useMemo(
    () => new Map(occurrences.map((item) => [item.id, createMarkerIcon(item, item.id === selectedId)])),
    [occurrences, selectedId],
  );

  return (
    <MapContainer
      center={[JOINVILLE_CENTER.latitude, JOINVILLE_CENTER.longitude]}
      zoom={12}
      zoomControl={false}
      scrollWheelZoom
      className="h-[32rem] w-full lg:h-[38rem]"
      aria-label="Mapa interativo das ocorrências filtradas em Joinville"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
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
  );
}
