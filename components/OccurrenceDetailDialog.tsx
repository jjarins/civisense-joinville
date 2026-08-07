"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Clock3,
  MapPin,
  RefreshCw,
  UserRound,
} from "lucide-react";

import { CategoryIcon } from "@/components/CategoryIcon";
import { KindBadge, SeverityBadge, StatusBadge } from "@/components/OccurrenceBadges";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { formatDateTime, getCategoryMeta, getStatusMeta } from "@/lib/format";
import type { ApiSuccess, OccurrenceDetail } from "@/lib/types";

interface OccurrenceDetailDialogProps {
  id: string | null;
  open: boolean;
  onClose: () => void;
}

export function OccurrenceDetailDialog({ id, open, onClose }: OccurrenceDetailDialogProps) {
  const [detail, setDetail] = useState<OccurrenceDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    if (!open || !id) {
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setDetail(null);

    void fetch(`/api/occurrences/${encodeURIComponent(id)}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    })
      .then(async (response) => {
        const body: unknown = await response.json();
        if (!response.ok) {
          const message = (body as { error?: { message?: string } }).error?.message;
          throw new Error(message ?? "Não foi possível carregar esta ocorrência.");
        }
        setDetail((body as ApiSuccess<OccurrenceDetail>).data);
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === "AbortError") {
          return;
        }
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Não foi possível carregar esta ocorrência.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id, open, requestKey]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Detalhes da ocorrência"
      description="Informações e alterações registradas no histórico."
    >
      <div className="p-5 md:p-8">
        {loading ? (
          <div className="space-y-4" aria-busy="true" aria-live="polite">
            <span className="sr-only">Carregando detalhes.</span>
            <div className="skeleton h-7 w-3/4 rounded-lg" />
            <div className="skeleton h-20 rounded-xl" />
            <div className="skeleton h-40 rounded-xl" />
          </div>
        ) : null}

        {error ? (
          <div className="rounded-2xl border border-danger/30 bg-danger/10 p-5 text-danger">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-bold">Falha ao carregar</h3>
                <p className="mt-1 text-sm">{error}</p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => setRequestKey((value) => value + 1)}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Tentar novamente
            </Button>
          </div>
        ) : null}

        {detail ? (
          <article>
            <div className="flex flex-wrap items-center gap-2">
              {detail.isDemo ? <Badge tone="info">Demonstração</Badge> : <Badge>Comunidade</Badge>}
              <KindBadge kind={detail.kind} />
              <StatusBadge status={detail.status} />
              <SeverityBadge severity={detail.severity} />
            </div>

            <div className="mt-6 flex items-start gap-4">
              <span
                className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white"
                style={{ backgroundColor: getCategoryMeta(detail.category).color }}
              >
                <CategoryIcon category={detail.category} className="h-6 w-6" />
              </span>
              <div>
                <p className="font-data text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                  {getCategoryMeta(detail.category).label}
                </p>
                <h3 className="mt-1 text-2xl font-bold leading-tight tracking-tight md:text-3xl">
                  {detail.title}
                </h3>
              </div>
            </div>

            <p className="mt-6 whitespace-pre-wrap leading-relaxed text-secondary">
              {detail.description}
            </p>

            {detail.severity === "critical" ? (
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-critical/30 bg-critical/10 p-4 text-sm text-critical">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <p>
                  Este registro foi classificado como crítico. Em uma emergência real, acione a
                  Defesa Civil pelo <a href="tel:199" className="font-bold underline">199</a> ou os
                  Bombeiros Voluntários pelo <a href="tel:193" className="font-bold underline">193</a>.
                </p>
              </div>
            ) : null}

            <dl className="mt-7 grid gap-4 rounded-2xl border border-border bg-surface-muted p-5 sm:grid-cols-2">
              <div>
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
                  <MapPin className="h-4 w-4" aria-hidden="true" /> Local
                </dt>
                <dd className="mt-1.5 text-sm font-medium">{detail.neighborhood} · {detail.address}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" /> Observada em
                </dt>
                <dd className="mt-1.5 text-sm font-medium">{formatDateTime(detail.happenedAt)}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
                  <UserRound className="h-4 w-4" aria-hidden="true" /> Relato
                </dt>
                <dd className="mt-1.5 text-sm font-medium">{detail.reporterName}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
                  <Clock3 className="h-4 w-4" aria-hidden="true" /> Coordenadas
                </dt>
                <dd className="font-data mt-1.5 text-xs font-semibold">
                  {detail.latitude.toFixed(5)}, {detail.longitude.toFixed(5)}
                </dd>
              </div>
            </dl>

            <div className="mt-8">
              <h3 className="text-lg font-bold">Histórico</h3>
              <ol className="mt-4 border-l-2 border-border pl-5">
                {detail.history.map((entry) => (
                  <li key={entry.id} className="relative pb-6 last:pb-0">
                    <span
                      className="absolute -left-[1.68rem] top-1.5 h-3 w-3 rounded-full border-2 border-surface"
                      style={{ backgroundColor: getStatusMeta(entry.status).color }}
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <strong>{getStatusMeta(entry.status).label}</strong>
                      <time className="font-data text-xs text-muted" dateTime={entry.createdAt}>
                        {formatDateTime(entry.createdAt)}
                      </time>
                    </div>
                    <p className="mt-1 text-sm text-muted">{entry.note}</p>
                  </li>
                ))}
              </ol>
            </div>
          </article>
        ) : null}
      </div>
    </Dialog>
  );
}
