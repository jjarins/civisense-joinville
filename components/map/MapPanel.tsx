"use client";

import dynamic from "next/dynamic";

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
  return (
    <div className="surface-card overflow-hidden" data-lenis-prevent>
      <div className="flex flex-col gap-3 border-b border-border px-4 py-4 md:px-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-bold">Mapa das ocorrências</h3>
            <p className="mt-0.5 text-sm text-muted">
              {occurrences.length} marcador{occurrences.length === 1 ? "" : "es"} no recorte
            </p>
          </div>
          <span className="font-data rounded-lg bg-surface-muted px-2.5 py-1.5 text-xs font-semibold text-muted">
            JOINVILLE · SC
          </span>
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
        <OccurrenceMap occurrences={occurrences} selectedId={selectedId} onSelect={onSelect} />
      </div>
    </div>
  );
}
