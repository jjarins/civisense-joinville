"use client";

import { CheckCircle2, Crosshair, LoaderCircle, MapPin } from "lucide-react";

import { LocationPickerMap } from "@/components/map/LocationPickerMap";
import { PrivacyNotice } from "@/components/OccurrenceSafetyNotices";
import { Button } from "@/components/ui/Button";
import { JOINVILLE_CENTER } from "@/lib/constants";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

interface OccurrenceLocationPickerProps {
  coordinates: Coordinates | null;
  error?: string;
  isLocating: boolean;
  onChange: (latitude: number, longitude: number) => void;
  onUseCurrentLocation: () => void;
}

export function OccurrenceLocationPicker({
  coordinates,
  error,
  isLocating,
  onChange,
  onUseCurrentLocation,
}: OccurrenceLocationPickerProps) {
  const position = coordinates ?? JOINVILLE_CENTER;

  return (
    <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold">Localização no mapa</h3>
          <p className="text-sm text-muted">
            Clique no ponto aproximado da ocorrência.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={onUseCurrentLocation}
          disabled={isLocating}
        >
          {isLocating ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Crosshair className="h-4 w-4" aria-hidden="true" />
          )}
          {isLocating ? "Localizando" : "Usar meu local"}
        </Button>
      </div>

      <div
        id="occurrence-location"
        tabIndex={-1}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "occurrence-location-error" : undefined}
      >
        <LocationPickerMap
          latitude={position.latitude}
          longitude={position.longitude}
          selected={Boolean(coordinates)}
          onChange={onChange}
        />
      </div>

      {error ? (
        <p
          id="occurrence-location-error"
          className="flex items-start gap-2 text-sm text-danger"
          role="alert"
        >
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : coordinates ? (
        <p
          className="flex items-center gap-2 text-sm text-success"
          role="status"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Local marcado:{" "}
          <span className="font-data text-xs">
            {coordinates.latitude.toFixed(5)},{" "}
            {coordinates.longitude.toFixed(5)}
          </span>
        </p>
      ) : (
        <p className="text-sm text-muted">Nenhum ponto marcado ainda.</p>
      )}

      <PrivacyNotice />
    </div>
  );
}
