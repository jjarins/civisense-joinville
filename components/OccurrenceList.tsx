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
        <div className="mt-7 grid place-items-center border-y border-border px-6 py-14 text-center">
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
        <ol className={cn("mt-7 min-w-0 border-t border-border", isLoading && "opacity-65")}>
          {occurrences.map((occurrence) => {
            const category = getCategoryMeta(occurrence.category);
            return (
              <li key={occurrence.id} className="occurrence-item min-w-0">
                <button
                  type="button"
                  onClick={() => onSelect(occurrence.id)}
                  className={cn(
                    "interactive-card group grid min-w-0 w-full gap-4 border-b border-border px-2 py-6 text-left sm:grid-cols-[3rem_minmax(0,1fr)] md:grid-cols-[3rem_minmax(0,1.15fr)_minmax(14rem,0.85fr)_auto] md:items-start md:gap-6 md:px-3",
                    selectedId === occurrence.id && "border-accent bg-accent-soft/45",
                  )}
                  aria-label={`Ver detalhes: ${occurrence.title}, ${occurrence.neighborhood}`}
                >
                  <span
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-white"
                      style={{ backgroundColor: category.color }}
                    >
                      <CategoryIcon category={occurrence.category} className="h-5 w-5" />
                  </span>

                  <div className="min-w-0">
                    <p className="font-data text-xs font-semibold uppercase tracking-[0.08em] text-accent">{category.label}</p>
                    <h3 className="mt-1 text-lg font-bold leading-snug tracking-tight md:text-xl">{occurrence.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{occurrence.description}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {occurrence.isDemo ? <Badge tone="info">Demonstração</Badge> : null}
                      <KindBadge kind={occurrence.kind} />
                      <SeverityBadge severity={occurrence.severity} />
                    </div>
                  </div>

                  <div className="grid gap-2 text-sm text-muted sm:col-start-2 md:col-start-auto">
                    <span className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{occurrence.neighborhood} · {occurrence.address}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" aria-hidden="true" />
                      Observada em {formatDateTime(occurrence.happenedAt)}
                    </span>
                  </div>

                  <span className="flex items-center justify-between gap-3 sm:col-start-2 md:col-start-auto md:flex-col md:items-end">
                    <StatusBadge status={occurrence.status} />
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-accent">
                      Ver histórico
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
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
