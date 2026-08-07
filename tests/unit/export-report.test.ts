import { describe, expect, it } from "vitest";

import { buildStandaloneReport } from "../../lib/export-report";
import type { OccurrenceFilters, OccurrenceListPayload } from "../../lib/types";

const filters: OccurrenceFilters = {
  search: '<script>alert("filtro")</script>',
  neighborhood: "all",
  kind: "all",
  category: "all",
  severity: "all",
  status: "all",
  startDate: "",
  endDate: "",
};

const payload: OccurrenceListPayload = {
  generatedAt: "2026-08-07T12:00:00.000Z",
  occurrences: [
    {
      id: "test-1",
      title: '<script>alert("registro")</script>',
      description: "Descrição segura & verificável com detalhes suficientes.",
      category: "other",
      kind: "mixed",
      severity: "low",
      status: "open",
      neighborhood: "Centro",
      address: "Rua de teste < 10",
      latitude: -26.3044,
      longitude: -48.8464,
      reporterName: "Cidadão anônimo",
      happenedAt: "2026-08-07T11:30:00.000Z",
      createdAt: "2026-08-07T12:00:00.000Z",
      updatedAt: "2026-08-07T12:00:00.000Z",
      isDemo: false,
    },
  ],
  summary: {
    total: 1,
    open: 1,
    inReview: 0,
    resolved: 0,
    critical: 0,
    demo: 0,
    byCategory: [],
    byKind: [],
    byMonth: [],
    byNeighborhood: [],
    bySeverity: [],
    byStatus: [],
  },
};

describe("buildStandaloneReport", () => {
  it("gera um HTML autônomo em pt-BR", () => {
    const report = buildStandaloneReport(payload, { ...filters, search: "" });

    expect(report).toContain("<!doctype html>");
    expect(report).toContain('<html lang="pt-BR">');
    expect(report).toContain("Relatório CiviSense Joinville");
    expect(report).toContain("Descrição segura &amp; verificável");
  });

  it("escapa conteúdo inserido pela comunidade e pelos filtros", () => {
    const report = buildStandaloneReport(payload, filters);

    expect(report).not.toContain('<script>alert("registro")</script>');
    expect(report).not.toContain('<script>alert("filtro")</script>');
    expect(report).toContain("&lt;script&gt;alert(&quot;registro&quot;)&lt;/script&gt;");
    expect(report).toContain("&lt;script&gt;alert(&quot;filtro&quot;)&lt;/script&gt;");
  });
});
