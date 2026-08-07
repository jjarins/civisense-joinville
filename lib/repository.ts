import { randomUUID } from "node:crypto";

import {
  OCCURRENCE_CATEGORIES,
  OCCURRENCE_KINDS,
  OCCURRENCE_STATUSES,
  SEVERITY_LEVELS,
} from "@/lib/constants";
import { getDatabase } from "@/lib/db";
import type { CreateOccurrenceInput } from "@/lib/schema";
import type {
  Occurrence,
  OccurrenceDetail,
  OccurrenceFilters,
  OccurrenceHistoryEntry,
  OccurrenceSummary,
} from "@/lib/types";

interface OccurrenceRow {
  id: string;
  title: string;
  description: string;
  category: Occurrence["category"];
  severity: Occurrence["severity"];
  status: Occurrence["status"];
  neighborhood: string;
  address: string;
  latitude: number;
  longitude: number;
  reporter_name: string;
  happened_at: string;
  created_at: string;
  updated_at: string;
  is_demo: number;
}

interface HistoryRow {
  id: number;
  occurrence_id: string;
  status: OccurrenceHistoryEntry["status"];
  note: string;
  created_at: string;
}

function mapOccurrence(row: OccurrenceRow): Occurrence {
  const kind = OCCURRENCE_CATEGORIES.find((item) => item.value === row.category)?.kind ?? "mixed";
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    kind,
    severity: row.severity,
    status: row.status,
    neighborhood: row.neighborhood,
    address: row.address,
    latitude: row.latitude,
    longitude: row.longitude,
    reporterName: row.reporter_name,
    happenedAt: row.happened_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isDemo: row.is_demo === 1,
  };
}

function mapHistory(row: HistoryRow): OccurrenceHistoryEntry {
  return {
    id: row.id,
    occurrenceId: row.occurrence_id,
    status: row.status,
    note: row.note,
    createdAt: row.created_at,
  };
}

function buildSummary(occurrences: readonly Occurrence[]): OccurrenceSummary {
  const countBy = <T extends string>(
    values: readonly T[],
    getValue: (occurrence: Occurrence) => T,
  ): Map<T, number> => {
    const counts = new Map(values.map((value) => [value, 0]));
    for (const occurrence of occurrences) {
      const value = getValue(occurrence);
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return counts;
  };

  const categoryCounts = countBy(
    OCCURRENCE_CATEGORIES.map((item) => item.value),
    (occurrence) => occurrence.category,
  );
  const kindCounts = countBy(
    OCCURRENCE_KINDS.map((item) => item.value),
    (occurrence) => occurrence.kind,
  );
  const severityCounts = countBy(
    SEVERITY_LEVELS.map((item) => item.value),
    (occurrence) => occurrence.severity,
  );
  const statusCounts = countBy(
    OCCURRENCE_STATUSES.map((item) => item.value),
    (occurrence) => occurrence.status,
  );
  const neighborhoodCounts = new Map<string, number>();
  const monthCounts = new Map<string, number>();

  for (const occurrence of occurrences) {
    neighborhoodCounts.set(
      occurrence.neighborhood,
      (neighborhoodCounts.get(occurrence.neighborhood) ?? 0) + 1,
    );
    const month = occurrence.happenedAt.slice(0, 7);
    monthCounts.set(month, (monthCounts.get(month) ?? 0) + 1);
  }

  return {
    total: occurrences.length,
    open: statusCounts.get("open") ?? 0,
    inReview: statusCounts.get("in_review") ?? 0,
    resolved: statusCounts.get("resolved") ?? 0,
    critical: severityCounts.get("critical") ?? 0,
    demo: occurrences.filter((occurrence) => occurrence.isDemo).length,
    byCategory: OCCURRENCE_CATEGORIES.map((item) => ({
      value: item.value,
      label: item.label,
      count: categoryCounts.get(item.value) ?? 0,
      color: item.color,
    })).filter((item) => item.count > 0),
    byKind: OCCURRENCE_KINDS.map((item) => ({
      value: item.value,
      label: item.pluralLabel,
      count: kindCounts.get(item.value) ?? 0,
      color: item.color,
    })),
    byMonth: [...monthCounts.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .slice(-6)
      .map(([value, count]) => ({
        value,
        label: new Intl.DateTimeFormat("pt-BR", {
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(`${value}-01T12:00:00.000Z`)),
        count,
        color: "#0369a1",
      })),
    byNeighborhood: [...neighborhoodCounts.entries()]
      .map(([label, count]) => ({ value: label, label, count }))
      .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label, "pt-BR")),
    bySeverity: SEVERITY_LEVELS.map((item) => ({
      value: item.value,
      label: item.label,
      count: severityCounts.get(item.value) ?? 0,
      color: item.color,
    })),
    byStatus: OCCURRENCE_STATUSES.map((item) => ({
      value: item.value,
      label: item.label,
      count: statusCounts.get(item.value) ?? 0,
      color: item.color,
    })),
  };
}

export function listOccurrences(filters: OccurrenceFilters): {
  occurrences: Occurrence[];
  summary: OccurrenceSummary;
} {
  const database = getDatabase();
  const where: string[] = [];
  const parameters: Record<string, string> = {};

  if (filters.search) {
    where.push(`(
      title LIKE @search ESCAPE '\\'
      OR description LIKE @search ESCAPE '\\'
      OR address LIKE @search ESCAPE '\\'
    )`);
    const escaped = filters.search.replace(/[\\%_]/g, "\\$&");
    parameters.search = `%${escaped}%`;
  }
  if (filters.neighborhood !== "all") {
    where.push("neighborhood = @neighborhood");
    parameters.neighborhood = filters.neighborhood;
  }
  if (filters.kind !== "all") {
    const categories = OCCURRENCE_CATEGORIES.filter((item) => item.kind === filters.kind);
    const placeholders = categories.map((_, index) => `@kindCategory${index}`);
    where.push(`category IN (${placeholders.join(", ")})`);
    categories.forEach((item, index) => {
      parameters[`kindCategory${index}`] = item.value;
    });
  }
  if (filters.category !== "all") {
    where.push("category = @category");
    parameters.category = filters.category;
  }
  if (filters.severity !== "all") {
    where.push("severity = @severity");
    parameters.severity = filters.severity;
  }
  if (filters.status !== "all") {
    where.push("status = @status");
    parameters.status = filters.status;
  }
  if (filters.startDate) {
    where.push("happened_at >= @startDate");
    parameters.startDate = new Date(`${filters.startDate}T00:00:00-03:00`).toISOString();
  }
  if (filters.endDate) {
    where.push("happened_at <= @endDate");
    parameters.endDate = new Date(`${filters.endDate}T23:59:59.999-03:00`).toISOString();
  }

  const clause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
  const rows = database
    .prepare(`SELECT * FROM occurrences ${clause} ORDER BY happened_at DESC, created_at DESC LIMIT 500`)
    .all(parameters) as OccurrenceRow[];
  const occurrences = rows.map(mapOccurrence);

  return { occurrences, summary: buildSummary(occurrences) };
}

export function getOccurrenceById(id: string): OccurrenceDetail | null {
  const database = getDatabase();
  const row = database.prepare("SELECT * FROM occurrences WHERE id = ?").get(id) as
    | OccurrenceRow
    | undefined;

  if (!row) {
    return null;
  }

  const historyRows = database
    .prepare("SELECT * FROM occurrence_history WHERE occurrence_id = ? ORDER BY created_at ASC, id ASC")
    .all(id) as HistoryRow[];

  return { ...mapOccurrence(row), history: historyRows.map(mapHistory) };
}

export function createOccurrence(input: CreateOccurrenceInput): OccurrenceDetail {
  const database = getDatabase();
  const id = randomUUID();
  const now = new Date().toISOString();
  const happenedAt = new Date(input.happenedAt).toISOString();
  const reporterName = input.reporterName?.trim() || "Cidadão anônimo";

  const insert = database.transaction(() => {
    database
      .prepare(`
        INSERT INTO occurrences (
          id, title, description, category, severity, status, neighborhood, address,
          latitude, longitude, reporter_name, happened_at, created_at, updated_at, is_demo
        ) VALUES (
          @id, @title, @description, @category, @severity, 'open', @neighborhood, @address,
          @latitude, @longitude, @reporterName, @happenedAt, @createdAt, @updatedAt, 0
        )
      `)
      .run({
        id,
        title: input.title,
        description: input.description,
        category: input.category,
        severity: input.severity,
        neighborhood: input.neighborhood,
        address: input.address,
        latitude: input.latitude,
        longitude: input.longitude,
        reporterName,
        happenedAt,
        createdAt: now,
        updatedAt: now,
      });

    database
      .prepare(`
        INSERT INTO occurrence_history (occurrence_id, status, note, created_at)
        VALUES (?, 'open', ?, ?)
      `)
      .run(id, "Ocorrência registrada pela comunidade.", now);
  });

  insert();
  const created = getOccurrenceById(id);

  if (!created) {
    throw new Error("A ocorrência foi gravada, mas não pôde ser relida.");
  }

  return created;
}

export function checkDatabaseHealth(): boolean {
  const result = getDatabase().prepare("SELECT 1 AS ok").get() as { ok: number };
  return result.ok === 1;
}
