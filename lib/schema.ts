import { z } from "zod";

import {
  CATEGORY_VALUES,
  JOINVILLE_BOUNDS,
  JOINVILLE_NEIGHBORHOODS,
  KIND_VALUES,
  SEVERITY_VALUES,
  STATUS_VALUES,
} from "@/lib/constants";

const dateTimeSchema = z
  .string()
  .trim()
  .min(1, "Informe quando a ocorrência foi observada.")
  .refine(
    (value) => !Number.isNaN(Date.parse(value)),
    "Informe uma data e hora válidas.",
  )
  .refine(
    (value) =>
      Number.isNaN(Date.parse(value)) ||
      Date.parse(value) <= Date.now() + 5 * 60_000,
    "A data da ocorrência não pode estar no futuro.",
  );

function isValidIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const filterDateSchema = z
  .string()
  .trim()
  .refine(
    (value) => !value || isValidIsoDate(value),
    "Informe uma data válida.",
  )
  .catch("");

export const createOccurrenceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(8, "Resuma a ocorrência em pelo menos 8 caracteres.")
    .max(90, "Use no máximo 90 caracteres no título."),
  description: z
    .string()
    .trim()
    .min(20, "Descreva a situação em pelo menos 20 caracteres.")
    .max(1_000, "Use no máximo 1.000 caracteres na descrição."),
  category: z.enum(CATEGORY_VALUES, {
    message: "Selecione uma categoria válida.",
  }),
  severity: z.enum(SEVERITY_VALUES, {
    message: "Selecione uma gravidade válida.",
  }),
  neighborhood: z.enum(JOINVILLE_NEIGHBORHOODS, {
    message: "Selecione um bairro de Joinville.",
  }),
  address: z
    .string()
    .trim()
    .min(5, "Informe um ponto de referência ou endereço.")
    .max(160, "Use no máximo 160 caracteres no endereço."),
  latitude: z
    .number({ message: "Selecione a localização no mapa." })
    .min(JOINVILLE_BOUNDS.minLatitude, "A localização deve estar em Joinville.")
    .max(
      JOINVILLE_BOUNDS.maxLatitude,
      "A localização deve estar em Joinville.",
    ),
  longitude: z
    .number({ message: "Selecione a localização no mapa." })
    .min(
      JOINVILLE_BOUNDS.minLongitude,
      "A localização deve estar em Joinville.",
    )
    .max(
      JOINVILLE_BOUNDS.maxLongitude,
      "A localização deve estar em Joinville.",
    ),
  reporterName: z
    .string()
    .trim()
    .max(80, "Use no máximo 80 caracteres no nome.")
    .optional()
    .default(""),
  happenedAt: dateTimeSchema,
  website: z.string().max(0, "Envio inválido.").optional().default(""),
});

export const occurrenceFiltersSchema = z
  .object({
    search: z.string().trim().max(100).catch(""),
    neighborhood: z
      .union([z.literal("all"), z.enum(JOINVILLE_NEIGHBORHOODS)])
      .catch("all"),
    kind: z.union([z.literal("all"), z.enum(KIND_VALUES)]).catch("all"),
    category: z.union([z.literal("all"), z.enum(CATEGORY_VALUES)]).catch("all"),
    severity: z.union([z.literal("all"), z.enum(SEVERITY_VALUES)]).catch("all"),
    status: z.union([z.literal("all"), z.enum(STATUS_VALUES)]).catch("all"),
    startDate: filterDateSchema,
    endDate: filterDateSchema,
  })
  .refine(
    ({ startDate, endDate }) => !startDate || !endDate || startDate <= endDate,
    {
      message: "A data inicial deve ser anterior à data final.",
      path: ["endDate"],
    },
  );

export type CreateOccurrenceInput = z.infer<typeof createOccurrenceSchema>;
