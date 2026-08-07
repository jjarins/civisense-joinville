import { BarChart3, Layers3, MapPin } from "lucide-react";

import type { CountByLabel, OccurrenceSummary } from "@/lib/types";

function Bars({ items, emptyLabel }: { items: CountByLabel[]; emptyLabel: string }) {
  if (items.length === 0) {
    return <p className="py-4 text-sm text-muted">{emptyLabel}</p>;
  }

  const max = Math.max(...items.map((item) => item.count), 1);
  return (
    <ul className="mt-4 space-y-3">
      {items.map((item) => {
        const percentage = (item.count / max) * 100;
        return (
          <li key={item.value}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-medium">{item.label}</span>
              <span className="font-data text-xs font-semibold text-muted">{item.count}</span>
            </div>
            <div className="h-2 rounded-full bg-surface-muted" aria-hidden="true">
              <div
                className="h-2 min-w-1 origin-left rounded-full bg-accent"
                style={{ width: `${percentage}%`, backgroundColor: item.color }}
              />
            </div>
            <span className="sr-only">
              {item.label}: {item.count} de {max} no maior grupo.
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function InsightsPanel({ summary }: { summary: OccurrenceSummary }) {
  return (
    <aside className="grid content-start gap-4" aria-label="Análises do recorte">
      <article className="surface-card p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-soft text-accent">
            <Layers3 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-bold">Por categoria</h3>
            <p className="text-xs text-muted">Distribuição dos registros</p>
          </div>
        </div>
        <Bars items={summary.byCategory} emptyLabel="Nenhuma categoria neste recorte." />
      </article>

      <article className="surface-card p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-soft text-accent">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-bold">Bairros em destaque</h3>
            <p className="text-xs text-muted">Cinco maiores contagens</p>
          </div>
        </div>
        <Bars
          items={summary.byNeighborhood.slice(0, 5)}
          emptyLabel="Nenhum bairro neste recorte."
        />
      </article>

      <article className="surface-card p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-soft text-accent">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-bold">Situação</h3>
            <p className="text-xs text-muted">Abertas, em análise e resolvidas</p>
          </div>
        </div>
        <ul className="mt-4 space-y-2.5">
          {summary.byStatus.map((item) => (
            <li key={item.value} className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                {item.label}
              </span>
              <strong className="font-data">{item.count}</strong>
            </li>
          ))}
        </ul>
      </article>
    </aside>
  );
}
