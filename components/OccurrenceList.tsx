import { ArrowRight, CalendarDays, MapPin, SearchX } from "lucide-react";

import { CategoryIcon } from "@/components/CategoryIcon";
import { KindBadge, SeverityBadge, StatusBadge } from "@/components/OccurrenceBadges";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDateTime, getCategoryMeta } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Occurrence } from "@/lib/types";

interface OccurrenceListProps {
  occurrences: Occurrence[];
  selectedId: string | null;
  isLoading: boolean;
  onSelect: (id: string) => void;
  onClearFilters: () => void;
}

export function OccurrenceList({
  occurrences,
  selectedId,
  isLoading,
  onSelect,
  onClearFilters,
}: OccurrenceListProps) {
  return (
    <section id="ocorrencias" className="app-container py-12 md:py-16" aria-labelledby="list-title">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-data text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Histórico consultável
          </p>
          <h2 id="list-title" className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
            Ocorrências recentes
          </h2>
        </div>
        <p className="text-sm text-muted" aria-live="polite">
          {isLoading ? "Atualizando…" : `${occurrences.length} resultado${occurrences.length === 1 ? "" : "s"}`}
        </p>
      </div>

      {occurrences.length === 0 ? (
        <div className="surface-card mt-7 grid place-items-center px-6 py-14 text-center">
          <SearchX className="h-10 w-10 text-accent" aria-hidden="true" />
          <h3 className="mt-5 text-xl font-bold">Nenhuma ocorrência encontrada</h3>
          <p className="mt-2 max-w-md text-muted">
            Tente remover um filtro ou ampliar o período pesquisado.
          </p>
          <Button variant="secondary" className="mt-6" onClick={onClearFilters}>
            Limpar filtros
          </Button>
        </div>
      ) : (
        <ol className={cn("mt-7 grid min-w-0 gap-4 lg:grid-cols-2", isLoading && "opacity-65")}>
          {occurrences.map((occurrence) => {
            const category = getCategoryMeta(occurrence.category);
            return (
              <li key={occurrence.id} className="occurrence-item min-w-0">
                <button
                  type="button"
                  onClick={() => onSelect(occurrence.id)}
                  className={cn(
                    "surface-card interactive-card group flex h-full min-w-0 w-full flex-col p-5 text-left md:p-6",
                    selectedId === occurrence.id && "border-accent ring-3 ring-accent/15",
                  )}
                  aria-label={`Ver detalhes: ${occurrence.title}, ${occurrence.neighborhood}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white"
                      style={{ backgroundColor: category.color }}
                    >
                      <CategoryIcon category={occurrence.category} className="h-5 w-5" />
                    </span>
                    <div className="flex flex-wrap justify-end gap-2">
                      {occurrence.isDemo ? <Badge tone="info">Demonstração</Badge> : null}
                      <StatusBadge status={occurrence.status} />
                    </div>
                  </div>

                  <p className="font-data mt-5 text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                    {category.label}
                  </p>
                  <h3 className="mt-1 text-lg font-bold leading-snug tracking-tight md:text-xl">
                    {occurrence.title}
                  </h3>
                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">
                    {occurrence.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <KindBadge kind={occurrence.kind} />
                    <SeverityBadge severity={occurrence.severity} />
                  </div>

                  <div className="mt-auto grid gap-2 border-t border-border pt-5 text-sm text-muted">
                    <span className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{occurrence.neighborhood} · {occurrence.address}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" aria-hidden="true" />
                      Observada em {formatDateTime(occurrence.happenedAt)}
                    </span>
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                    Ver histórico
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
