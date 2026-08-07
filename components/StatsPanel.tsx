import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  MapPinned,
  type LucideIcon,
} from "lucide-react";

import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import type { OccurrenceSummary } from "@/lib/types";

interface Metric {
  label: string;
  value: number;
  detail: string;
  icon: LucideIcon;
  tone: string;
}

export function StatsPanel({ summary }: { summary: OccurrenceSummary }) {
  const metrics: Metric[] = [
    {
      label: "No recorte",
      value: summary.total,
      detail: "ocorrências encontradas",
      icon: MapPinned,
      tone: "bg-info/10 text-info",
    },
    {
      label: "Abertas",
      value: summary.open,
      detail: "aguardando atualização",
      icon: AlertTriangle,
      tone: "bg-danger/10 text-danger",
    },
    {
      label: "Em análise",
      value: summary.inReview,
      detail: "com acompanhamento",
      icon: Clock3,
      tone: "bg-warning/10 text-warning",
    },
    {
      label: "Resolvidas",
      value: summary.resolved,
      detail: "encerradas no histórico",
      icon: CheckCircle2,
      tone: "bg-success/10 text-success",
    },
  ];

  return (
    <section id="visao-geral" className="app-container py-12 md:py-16" aria-labelledby="stats-title">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-data text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Panorama do recorte
          </p>
          <h2 id="stats-title" className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
            Leitura rápida da cidade
          </h2>
        </div>
        <p className="max-w-md text-sm text-muted">
          Os números mudam conforme os filtros e não representam estatísticas oficiais.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article key={metric.label} className="surface-card p-4 md:p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold text-muted">{metric.label}</p>
                <span className={`grid h-9 w-9 place-items-center rounded-xl ${metric.tone}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="font-data mt-5 text-3xl font-bold tracking-tight md:text-4xl">
                <AnimatedNumber value={metric.value} />
              </p>
              <p className="mt-1 text-xs text-muted md:text-sm">{metric.detail}</p>
            </article>
          );
        })}
      </div>

      {summary.critical > 0 ? (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-critical/30 bg-critical/10 p-4 text-sm text-critical">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            <strong>{summary.critical} ocorrência{summary.critical === 1 ? "" : "s"} de gravidade crítica</strong>{" "}
            neste recorte. Confira os detalhes e, em uma emergência real, acione a Defesa Civil pelo 199.
          </p>
        </div>
      ) : null}
    </section>
  );
}
