"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import { CategoryIcon } from "@/components/CategoryIcon";
import { MapSkeleton } from "@/components/map/MapSkeleton";
import { OCCURRENCE_CATEGORIES } from "@/lib/constants";
import type { Occurrence } from "@/lib/types";

const OccurrenceMap = dynamic(() => import("@/components/map/OccurrenceMap"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

interface MapPanelProps {
  occurrences: Occurrence[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function MapPanel({ occurrences, selectedId, onSelect }: MapPanelProps) {
  const [showBoundaries, setShowBoundaries] = useState(true);

  return (
    <div className="isolate overflow-hidden rounded-md border border-border bg-surface" data-lenis-prevent>
      <div className="flex flex-col gap-3 border-b border-border px-4 py-4 md:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold">Mapa das ocorrências</h3>
            <p className="mt-0.5 text-sm text-muted">
              {occurrences.length} marcador{occurrences.length === 1 ? "" : "es"} no recorte
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs font-semibold text-primary transition-colors hover:border-accent">
              <input
                type="checkbox"
                checked={showBoundaries}
                onChange={(event) => setShowBoundaries(event.target.checked)}
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              Limites oficiais
            </label>
            <span className="font-data border-l border-border px-2.5 py-1.5 text-xs font-semibold text-muted">
              JOINVILLE · SC
            </span>
          </div>
        </div>
        <ul className="flex gap-x-4 gap-y-2 overflow-x-auto pb-1" aria-label="Legenda do mapa">
          {OCCURRENCE_CATEGORIES.map((category) => (
            <li key={category.value} className="flex shrink-0 items-center gap-1.5 text-xs text-muted">
              <span
                className="grid h-5 w-5 place-items-center rounded-md text-white"
                style={{ backgroundColor: category.color }}
              >
                <CategoryIcon category={category.value} className="h-3 w-3" />
              </span>
              {category.shortLabel}
            </li>
          ))}
        </ul>
      </div>
      <div className="relative" role="region" aria-label="Mapa interativo de Joinville">
        <OccurrenceMap
          occurrences={occurrences}
          selectedId={selectedId}
          showBoundaries={showBoundaries}
          onSelect={onSelect}
        />
      </div>
      <p className="border-t border-border px-4 py-3 text-xs text-muted md:px-6">
        Limites de bairros: <a className="font-semibold text-accent underline-offset-2 hover:underline" href="https://geo.joinville.sc.gov.br/server/rest/services/Hosted/BAIRROS/FeatureServer/3" target="_blank" rel="noreferrer">SIMGeo / Prefeitura de Joinville</a>.
      </p>
    </div>
  );
}
