"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { DEFAULT_FILTERS } from "@/lib/constants";
import type { CreateOccurrenceInput } from "@/lib/schema";
import type {
  ApiError,
  ApiSuccess,
  OccurrenceDetail,
  OccurrenceFilters,
  OccurrenceListPayload,
} from "@/lib/types";

export class OccurrenceRequestError extends Error {
  fields?: Record<string, string[]>;

  constructor(message: string, fields?: Record<string, string[]>) {
    super(message);
    this.name = "OccurrenceRequestError";
    this.fields = fields;
  }
}

function filtersToQuery(filters: OccurrenceFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value && value !== "all") {
      params.set(key, value);
    }
  }
  return params.toString();
}

function readApiError(value: unknown, fallback: string): OccurrenceRequestError {
  const response = value as Partial<ApiError>;
  return new OccurrenceRequestError(
    response.error?.message ?? fallback,
    response.error?.fields,
  );
}

export function useOccurrences(initialData: OccurrenceListPayload) {
  const [filters, setFilters] = useState<OccurrenceFilters>({ ...DEFAULT_FILTERS });
  const [data, setData] = useState(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firstRender = useRef(true);

  const load = useCallback(async (nextFilters: OccurrenceFilters, signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const query = filtersToQuery(nextFilters);
      const response = await fetch(`/api/occurrences${query ? `?${query}` : ""}`, {
        signal,
        headers: { Accept: "application/json" },
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        throw readApiError(body, "Não foi possível atualizar as ocorrências.");
      }
      setData((body as ApiSuccess<OccurrenceListPayload>).data);
    } catch (requestError) {
      if (requestError instanceof DOMException && requestError.name === "AbortError") {
        return;
      }
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Não foi possível atualizar as ocorrências.",
      );
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(
      () => void load(filters, controller.signal),
      filters.search ? 260 : 0,
    );

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [filters, load]);

  const updateFilter = useCallback(
    <Key extends keyof OccurrenceFilters>(key: Key, value: OccurrenceFilters[Key]) => {
      setFilters((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const clearFilters = useCallback(() => {
    setFilters({ ...DEFAULT_FILTERS });
  }, []);

  const retry = useCallback(() => load(filters), [filters, load]);

  const create = useCallback(
    async (input: CreateOccurrenceInput): Promise<OccurrenceDetail> => {
      const response = await fetch("/api/occurrences", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(input),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        throw readApiError(body, "Não foi possível registrar a ocorrência.");
      }

      const occurrence = (body as ApiSuccess<OccurrenceDetail>).data;
      const resetFilters: OccurrenceFilters = { ...DEFAULT_FILTERS };
      setFilters(resetFilters);
      await load(resetFilters);
      return occurrence;
    },
    [load],
  );

  const activeFilterCount = Object.values(filters).filter(
    (value) => value !== "" && value !== "all",
  ).length;

  return {
    data,
    filters,
    isLoading,
    error,
    activeFilterCount,
    updateFilter,
    clearFilters,
    retry,
    create,
  };
}
