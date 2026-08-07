import { existsSync, rmSync } from "node:fs";
import { resolve } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { OccurrenceFilters } from "../../lib/types";

const databasePath = resolve(process.cwd(), "data", "civisense.test.db");
const defaultFilters: OccurrenceFilters = {
  search: "",
  neighborhood: "all",
  kind: "all",
  category: "all",
  severity: "all",
  status: "all",
  startDate: "",
  endDate: "",
};

let repository: typeof import("../../lib/repository");
let closeDatabase: typeof import("../../lib/db")["closeDatabase"] | undefined;

beforeAll(async () => {
  for (const suffix of ["", "-shm", "-wal"]) {
    const file = `${databasePath}${suffix}`;
    if (existsSync(file)) {
      rmSync(file, { force: true });
    }
  }

  process.env.CIVISENSE_DATABASE_PATH = databasePath;
  repository = await import("../../lib/repository");
  ({ closeDatabase } = await import("../../lib/db"));
});

afterAll(() => {
  closeDatabase?.();
  for (const suffix of ["", "-shm", "-wal"]) {
    const file = `${databasePath}${suffix}`;
    if (existsSync(file)) {
      rmSync(file, { force: true });
    }
  }
  delete process.env.CIVISENSE_DATABASE_PATH;
});

describe("repositório de ocorrências", () => {
  it("cria o banco com os 12 cenários demonstrativos", () => {
    const result = repository.listOccurrences(defaultFilters);
    expect(result.occurrences).toHaveLength(12);
    expect(result.summary.demo).toBe(12);
    expect(result.summary.total).toBe(12);
  });

  it("combina filtros de categoria e status", () => {
    const result = repository.listOccurrences({
      ...defaultFilters,
      category: "flooding",
      status: "resolved",
    });

    expect(result.occurrences).toHaveLength(2);
    expect(result.occurrences.every((item) => item.category === "flooding")).toBe(true);
    expect(result.occurrences.every((item) => item.status === "resolved")).toBe(true);
  });

  it("diferencia ocorrências urbanas, climáticas e mistas", () => {
    const climatic = repository.listOccurrences({
      ...defaultFilters,
      kind: "climatic",
    });

    expect(climatic.occurrences.length).toBeGreaterThan(0);
    expect(climatic.occurrences.every((item) => item.kind === "climatic")).toBe(true);
    expect(climatic.summary.byKind.find((item) => item.value === "urban")?.count).toBe(0);
    expect(climatic.summary.byMonth.length).toBeGreaterThan(0);
  });

  it("persiste um novo registro e cria o primeiro evento do histórico", () => {
    const created = repository.createOccurrence({
      title: "Buraco próximo à ciclovia",
      description: "O pavimento está danificado e exige atenção de quem circula de bicicleta.",
      category: "pothole",
      severity: "moderate",
      neighborhood: "Centro",
      address: "Próximo à travessia principal",
      latitude: -26.3044,
      longitude: -48.8464,
      reporterName: "",
      happenedAt: "2026-08-07T09:30",
      website: "",
    });

    expect(created.isDemo).toBe(false);
    expect(created.status).toBe("open");
    expect(created.reporterName).toBe("Cidadão anônimo");
    expect(created.history).toHaveLength(1);
    expect(repository.getOccurrenceById(created.id)?.title).toBe(created.title);
  });
});
