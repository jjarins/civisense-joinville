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
      tone: "text-info",
    },
    {
      label: "Abertas",
      value: summary.open,
      detail: "aguardando atualização",
      icon: AlertTriangle,
      tone: "text-danger",
    },
    {
      label: "Em análise",
      value: summary.inReview,
      detail: "com acompanhamento",
      icon: Clock3,
      tone: "text-warning",
    },
    {
      label: "Resolvidas",
      value: summary.resolved,
      detail: "encerradas no histórico",
      icon: CheckCircle2,
      tone: "text-success",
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

      <dl className="mt-8 grid grid-cols-2 border-y border-border lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.label}
              className="border-b border-border px-3 py-5 odd:border-r last:border-b-0 lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
            >
              <dt className="flex items-center gap-2 text-sm font-semibold text-muted">
                <Icon className={`h-4 w-4 ${metric.tone}`} aria-hidden="true" />
                {metric.label}
              </dt>
              <dd className="font-data mt-4 text-4xl font-bold tracking-tight md:text-5xl">
                <AnimatedNumber value={metric.value} />
              </dd>
              <dd className="mt-1 text-xs text-muted md:text-sm">{metric.detail}</dd>
            </div>
          );
        })}
      </dl>

      {summary.critical > 0 ? (
        <div className="mt-5 flex items-start gap-3 border-l-2 border-critical bg-critical/8 px-4 py-3 text-sm text-critical">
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
