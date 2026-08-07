"use client";

import { useEffect, useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

import type { LocationPickerProps } from "@/components/map/LocationPickerMap";

function ClickHandler({ onChange }: Pick<LocationPickerProps, "onChange">) {
  useMapEvents({
    click: (event) => onChange(event.latlng.lat, event.latlng.lng),
  });
  return null;
}

function CenterController({ latitude, longitude }: Pick<LocationPickerProps, "latitude" | "longitude">) {
  const map = useMap();
  useEffect(() => {
    map.panTo([latitude, longitude], { animate: false });
  }, [latitude, longitude, map]);
  return null;
}

export default function PickerMap({ latitude, longitude, selected, onChange }: LocationPickerProps) {
  const icon = useMemo(
    () =>
      L.divIcon({
        className: "",
        html: '<span class="civisense-marker" data-selected="true" style="background:#0369a1"><span>LOCAL</span></span>',
        iconSize: [36, 36],
        iconAnchor: [18, 34],
      }),
    [],
  );

  return (
    <div className="map-crosshair overflow-hidden rounded-2xl border border-border" data-lenis-prevent>
      <MapContainer
        center={[latitude, longitude]}
        zoom={14}
        scrollWheelZoom={false}
        className="h-72 w-full"
        aria-label="Selecione a localização da ocorrência no mapa"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {selected ? (
          <Marker position={[latitude, longitude]} icon={icon} keyboard={false} />
        ) : null}
        <ClickHandler onChange={onChange} />
        <CenterController latitude={latitude} longitude={longitude} />
      </MapContainer>
    </div>
  );
}
