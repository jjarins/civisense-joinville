import {
  OCCURRENCE_CATEGORIES,
  OCCURRENCE_KINDS,
  OCCURRENCE_STATUSES,
  SEVERITY_LEVELS,
} from "@/lib/constants";
import type {
  OccurrenceCategory,
  OccurrenceKind,
  OccurrenceStatus,
  Severity,
} from "@/lib/types";

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "America/Sao_Paulo",
});

export function formatDateTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Data não informada" : dateTimeFormatter.format(date);
}

export function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Data não informada" : dateFormatter.format(date);
}

export function getCategoryMeta(category: OccurrenceCategory) {
  return OCCURRENCE_CATEGORIES.find((item) => item.value === category) ?? {
    value: "other" as const,
    label: "Outro",
    shortLabel: "Outro",
    kind: "mixed" as const,
    color: "#475569",
  };
}

export function getKindMeta(kind: OccurrenceKind) {
  return OCCURRENCE_KINDS.find((item) => item.value === kind) ?? {
    value: "mixed" as const,
    label: "Mista",
    pluralLabel: "Mistas",
    description: "Impactos ambientais com reflexo na infraestrutura",
    color: "#7c3aed",
  };
}

export function getSeverityMeta(severity: Severity) {
  return SEVERITY_LEVELS.find((item) => item.value === severity) ?? {
    value: "low" as const,
    label: "Baixa",
    color: "#15803d",
    rank: 1,
  };
}

export function getStatusMeta(status: OccurrenceStatus) {
  return OCCURRENCE_STATUSES.find((item) => item.value === status) ?? {
    value: "open" as const,
    label: "Aberta",
    color: "#b91c1c",
  };
}

export function toLocalDateTimeInput(date = new Date()): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}
