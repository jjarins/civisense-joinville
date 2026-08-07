import { describe, expect, it } from "vitest";

import {
  createOccurrenceSchema,
  occurrenceFiltersSchema,
} from "../../lib/schema";

const validOccurrence = {
  title: "Buraco próximo à ciclovia",
  description:
    "O pavimento está danificado e exige atenção de quem circula de bicicleta.",
  category: "pothole",
  severity: "moderate",
  neighborhood: "Centro",
  address: "Próximo à travessia principal",
  latitude: -26.3044,
  longitude: -48.8464,
  reporterName: "",
  happenedAt: "2026-08-07T09:30",
  website: "",
} as const;

describe("createOccurrenceSchema", () => {
  it("aceita uma ocorrência completa em Joinville", () => {
    const result = createOccurrenceSchema.safeParse(validOccurrence);
    expect(result.success).toBe(true);
  });

  it("rejeita coordenadas fora do limite municipal adotado", () => {
    const result = createOccurrenceSchema.safeParse({
      ...validOccurrence,
      latitude: -27.5,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.latitude).toContain(
        "A localização deve estar em Joinville.",
      );
    }
  });

  it("rejeita o campo invisível usado como honeypot", () => {
    const result = createOccurrenceSchema.safeParse({
      ...validOccurrence,
      website: "https://spam.invalid",
    });
    expect(result.success).toBe(false);
  });

  it("rejeita uma ocorrência informada no futuro", () => {
    const result = createOccurrenceSchema.safeParse({
      ...validOccurrence,
      happenedAt: new Date(Date.now() + 60 * 60_000).toISOString(),
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.happenedAt).toContain(
        "A data da ocorrência não pode estar no futuro.",
      );
    }
  });
});

describe("occurrenceFiltersSchema", () => {
  it("normaliza filtros desconhecidos para padrões seguros", () => {
    const result = occurrenceFiltersSchema.parse({
      category: "desconhecida",
      kind: "desconhecido",
      severity: "desconhecida",
      status: "desconhecido",
      neighborhood: "Bairro inexistente",
    });

    expect(result).toMatchObject({
      category: "all",
      kind: "all",
      severity: "all",
      status: "all",
      neighborhood: "all",
    });
  });

  it("rejeita um intervalo de datas invertido", () => {
    const result = occurrenceFiltersSchema.safeParse({
      startDate: "2026-08-07",
      endDate: "2026-08-01",
    });
    expect(result.success).toBe(false);
  });

  it("descarta uma data de filtro impossível", () => {
    const result = occurrenceFiltersSchema.parse({ startDate: "2026-02-31" });
    expect(result.startDate).toBe("");
  });
});
