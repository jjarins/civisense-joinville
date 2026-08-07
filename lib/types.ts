import type {
  OCCURRENCE_CATEGORIES,
  OCCURRENCE_KINDS,
  OCCURRENCE_STATUSES,
  SEVERITY_LEVELS,
} from "@/lib/constants";

export type OccurrenceCategory = (typeof OCCURRENCE_CATEGORIES)[number]["value"];
export type OccurrenceKind = (typeof OCCURRENCE_KINDS)[number]["value"];
export type Severity = (typeof SEVERITY_LEVELS)[number]["value"];
export type OccurrenceStatus = (typeof OCCURRENCE_STATUSES)[number]["value"];

export interface Occurrence {
  id: string;
  title: string;
  description: string;
  category: OccurrenceCategory;
  kind: OccurrenceKind;
  severity: Severity;
  status: OccurrenceStatus;
  neighborhood: string;
  address: string;
  latitude: number;
  longitude: number;
  reporterName: string;
  happenedAt: string;
  createdAt: string;
  updatedAt: string;
  isDemo: boolean;
}

export interface OccurrenceHistoryEntry {
  id: number;
  occurrenceId: string;
  status: OccurrenceStatus;
  note: string;
  createdAt: string;
}

export interface OccurrenceDetail extends Occurrence {
  history: OccurrenceHistoryEntry[];
}

export interface OccurrenceFilters {
  search: string;
  neighborhood: string;
  kind: OccurrenceKind | "all";
  category: OccurrenceCategory | "all";
  severity: Severity | "all";
  status: OccurrenceStatus | "all";
  startDate: string;
  endDate: string;
}

export interface CountByLabel {
  value: string;
  label: string;
  count: number;
  color?: string;
}

export interface OccurrenceSummary {
  total: number;
  open: number;
  inReview: number;
  resolved: number;
  critical: number;
  demo: number;
  byCategory: CountByLabel[];
  byKind: CountByLabel[];
  byMonth: CountByLabel[];
  byNeighborhood: CountByLabel[];
  bySeverity: CountByLabel[];
  byStatus: CountByLabel[];
}

export interface OccurrenceListPayload {
  occurrences: Occurrence[];
  summary: OccurrenceSummary;
  generatedAt: string;
}

export interface ApiSuccess<T> {
  data: T;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string[]>;
  };
}
