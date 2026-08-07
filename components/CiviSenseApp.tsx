"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, FlaskConical, RefreshCw } from "lucide-react";

import { AboutSection } from "@/components/AboutSection";
import { AppFooter } from "@/components/AppFooter";
import { AppHeader } from "@/components/AppHeader";
import { FilterPanel } from "@/components/FilterPanel";
import { HeroSummary } from "@/components/HeroSummary";
import { InsightsPanel } from "@/components/InsightsPanel";
import { MapPanel } from "@/components/map/MapPanel";
import { NewOccurrenceDialog } from "@/components/NewOccurrenceDialog";
import { OccurrenceDetailDialog } from "@/components/OccurrenceDetailDialog";
import { OccurrenceList } from "@/components/OccurrenceList";
import { StatsPanel } from "@/components/StatsPanel";
import { Toast } from "@/components/Toast";
import { Button } from "@/components/ui/Button";
import { useOccurrences } from "@/hooks/useOccurrences";
import { downloadStandaloneReport } from "@/lib/export-report";
import type { OccurrenceDetail, OccurrenceListPayload } from "@/lib/types";

export function CiviSenseApp({
  initialData,
  isEphemeralDeployment,
}: {
  initialData: OccurrenceListPayload;
  isEphemeralDeployment: boolean;
}) {
  const {
    data,
    filters,
    isLoading,
    error,
    activeFilterCount,
    updateFilter,
    clearFilters,
    retry,
    create,
  } = useOccurrences(initialData);
  const [newDialogOpen, setNewDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (
      selectedId &&
      !data.occurrences.some((occurrence) => occurrence.id === selectedId)
    ) {
      setSelectedId(null);
      setDetailOpen(false);
    }
  }, [data.occurrences, selectedId]);

  const selectOccurrence = (id: string) => {
    setSelectedId(id);
    setDetailOpen(true);
  };

  const handleCreated = (occurrence: OccurrenceDetail) => {
    setNewDialogOpen(false);
    setSelectedId(occurrence.id);
    setDetailOpen(true);
    setToast("Ocorrência registrada. Ela já aparece no mapa e no histórico.");
  };

  const closeToast = useCallback(() => setToast(null), []);

  const exploreMap = () => {
    document
      .querySelector("#mapa")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <div data-app-shell>
        <AppHeader onRegister={() => setNewDialogOpen(true)} />
        <main id="conteudo">
          <HeroSummary
            onRegister={() => setNewDialogOpen(true)}
            onExplore={exploreMap}
          />

          <div className="border-b border-info/20 bg-info/10">
            <div className="app-container flex items-start gap-3 py-4 text-sm text-info">
              <FlaskConical
                className="mt-0.5 h-5 w-5 shrink-0"
                aria-hidden="true"
              />
              <p>
                <strong>Ambiente demonstrativo:</strong> os registros iniciais
                são cenários fictícios, sinalizados individualmente. A
                plataforma não representa estatísticas oficiais.
                {isEphemeralDeployment ? (
                  <span>
                    {" "}Nesta implantação da Vercel, novos cadastros são temporários e podem
                    ser reiniciados.
                  </span>
                ) : null}
              </p>
            </div>
          </div>

          <StatsPanel summary={data.summary} />

          <section
            id="mapa"
            className="border-y border-border bg-surface-muted py-12 md:py-16"
            aria-labelledby="map-section-title"
          >
            <div className="app-container">
              <div className="max-w-3xl">
                <p className="font-data text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                  Exploração territorial
                </p>
                <h2
                  id="map-section-title"
                  className="mt-2 text-2xl font-bold tracking-tight md:text-3xl"
                >
                  Cruze tipo, local, categoria e período
                </h2>
                <p className="mt-3 text-muted">
                  Combine os filtros para entender o recorte e selecione
                  qualquer marcador para consultar os detalhes e o histórico.
                </p>
              </div>

              <div className="mt-7">
                <FilterPanel
                  filters={filters}
                  activeCount={activeFilterCount}
                  resultCount={data.occurrences.length}
                  isLoading={isLoading}
                  onChange={updateFilter}
                  onClear={clearFilters}
                  onExport={() => {
                    downloadStandaloneReport(data, filters);
                    setToast("Relatório HTML gerado com o recorte atual.");
                  }}
                />
              </div>

              {error ? (
                <div
                  className="mt-4 flex flex-col gap-4 rounded-2xl border border-danger/30 bg-danger/10 p-4 text-danger sm:flex-row sm:items-center sm:justify-between"
                  role="alert"
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle
                      className="mt-0.5 h-5 w-5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <strong>Falha ao atualizar.</strong> {error}
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void retry()}
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    Tentar novamente
                  </Button>
                </div>
              ) : null}

              <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
                <MapPanel
                  occurrences={data.occurrences}
                  selectedId={selectedId}
                  onSelect={selectOccurrence}
                />
                <InsightsPanel summary={data.summary} />
              </div>
            </div>
          </section>

          <OccurrenceList
            occurrences={data.occurrences}
            selectedId={selectedId}
            isLoading={isLoading}
            onSelect={selectOccurrence}
            onClearFilters={clearFilters}
          />
          <AboutSection />
        </main>
        <AppFooter />
      </div>

      <NewOccurrenceDialog
        open={newDialogOpen}
        onClose={() => setNewDialogOpen(false)}
        onCreate={create}
        onCreated={handleCreated}
      />
      <OccurrenceDetailDialog
        id={selectedId}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
      />
      <Toast message={toast} onClose={closeToast} />
    </>
  );
}
