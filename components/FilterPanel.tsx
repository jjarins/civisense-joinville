"use client";

import { Download, RotateCcw, Search, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { FormField, controlClassName } from "@/components/ui/FormField";
import {
  JOINVILLE_NEIGHBORHOODS,
  OCCURRENCE_CATEGORIES,
  OCCURRENCE_KINDS,
  OCCURRENCE_STATUSES,
  SEVERITY_LEVELS,
} from "@/lib/constants";
import type { OccurrenceFilters } from "@/lib/types";

interface FilterPanelProps {
  filters: OccurrenceFilters;
  activeCount: number;
  resultCount: number;
  isLoading: boolean;
  onChange: <Key extends keyof OccurrenceFilters>(
    key: Key,
    value: OccurrenceFilters[Key],
  ) => void;
  onClear: () => void;
  onExport: () => void;
}

export function FilterPanel({
  filters,
  activeCount,
  resultCount,
  isLoading,
  onChange,
  onClear,
  onExport,
}: FilterPanelProps) {
  return (
    <form
      className="surface-card p-4 md:p-6"
      onSubmit={(event) => event.preventDefault()}
      aria-label="Filtrar ocorrências"
    >
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent">
            <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-bold">Refine o mapa</h3>
            <p className="text-sm text-muted" aria-live="polite">
              {isLoading ? "Atualizando resultados…" : `${resultCount} ocorrência${resultCount === 1 ? "" : "s"}`}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={onClear} disabled={activeCount === 0}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Limpar {activeCount > 0 ? `(${activeCount})` : ""}
          </Button>
          <Button variant="secondary" size="sm" onClick={onExport} disabled={resultCount === 0}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Relatório HTML
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <FormField id="filter-search" label="Buscar" className="md:col-span-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="filter-search"
              type="search"
              value={filters.search}
              onChange={(event) => onChange("search", event.target.value)}
              placeholder="Título, descrição ou endereço"
              className={`${controlClassName} pl-10`}
              autoComplete="off"
            />
          </div>
        </FormField>

        <FormField id="filter-kind" label="Tipo">
          <select
            id="filter-kind"
            value={filters.kind}
            onChange={(event) =>
              onChange("kind", event.target.value as OccurrenceFilters["kind"])
            }
            className={controlClassName}
          >
            <option value="all">Todos os tipos</option>
            {OCCURRENCE_KINDS.map((kind) => (
              <option key={kind.value} value={kind.value}>
                {kind.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="filter-neighborhood" label="Bairro">
          <select
            id="filter-neighborhood"
            value={filters.neighborhood}
            onChange={(event) => onChange("neighborhood", event.target.value)}
            className={controlClassName}
          >
            <option value="all">Todos os bairros</option>
            {JOINVILLE_NEIGHBORHOODS.map((neighborhood) => (
              <option key={neighborhood} value={neighborhood}>
                {neighborhood}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="filter-category" label="Categoria">
          <select
            id="filter-category"
            value={filters.category}
            onChange={(event) =>
              onChange("category", event.target.value as OccurrenceFilters["category"])
            }
            className={controlClassName}
          >
            <option value="all">Todas as categorias</option>
            {OCCURRENCE_CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="filter-severity" label="Gravidade">
          <select
            id="filter-severity"
            value={filters.severity}
            onChange={(event) =>
              onChange("severity", event.target.value as OccurrenceFilters["severity"])
            }
            className={controlClassName}
          >
            <option value="all">Todas as gravidades</option>
            {SEVERITY_LEVELS.map((severity) => (
              <option key={severity.value} value={severity.value}>
                {severity.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="filter-status" label="Status">
          <select
            id="filter-status"
            value={filters.status}
            onChange={(event) =>
              onChange("status", event.target.value as OccurrenceFilters["status"])
            }
            className={controlClassName}
          >
            <option value="all">Todos os status</option>
            {OCCURRENCE_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="filter-start-date" label="Data inicial">
          <input
            id="filter-start-date"
            type="date"
            value={filters.startDate}
            onChange={(event) => onChange("startDate", event.target.value)}
            max={filters.endDate || undefined}
            className={controlClassName}
          />
        </FormField>

        <FormField id="filter-end-date" label="Data final">
          <input
            id="filter-end-date"
            type="date"
            value={filters.endDate}
            onChange={(event) => onChange("endDate", event.target.value)}
            min={filters.startDate || undefined}
            className={controlClassName}
          />
        </FormField>
      </div>
    </form>
  );
}
