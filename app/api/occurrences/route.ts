import { createOccurrence, listOccurrences } from "@/lib/repository";
import { consumeRateLimit } from "@/lib/rate-limit";
import { readJsonBody } from "@/lib/http";
import { createOccurrenceSchema, occurrenceFiltersSchema } from "@/lib/schema";
import { toRecordErrors } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const parsed = occurrenceFiltersSchema.safeParse({
    search: searchParams.get("search") ?? "",
    neighborhood: searchParams.get("neighborhood") ?? "all",
    kind: searchParams.get("kind") ?? "all",
    category: searchParams.get("category") ?? "all",
    severity: searchParams.get("severity") ?? "all",
    status: searchParams.get("status") ?? "all",
    startDate: searchParams.get("startDate") ?? "",
    endDate: searchParams.get("endDate") ?? "",
  });

  if (!parsed.success) {
    return Response.json(
      {
        error: {
          code: "INVALID_FILTERS",
          message: "Revise os filtros informados.",
          fields: toRecordErrors(parsed.error.issues),
        },
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const result = listOccurrences(parsed.data);
    return Response.json(
      { data: { ...result, generatedAt: new Date().toISOString() } },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      {
        error: {
          code: "DATABASE_UNAVAILABLE",
          message:
            "Não foi possível carregar as ocorrências agora. Tente novamente.",
        },
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  const forwardedFor = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const clientKey = forwardedFor || request.headers.get("x-real-ip") || "local";
  const rateLimit = consumeRateLimit(`occurrence:${clientKey}`, {
    limit: 8,
    windowMs: 60_000,
  });

  if (!rateLimit.allowed) {
    return Response.json(
      {
        error: {
          code: "RATE_LIMITED",
          message:
            "Muitos envios em pouco tempo. Aguarde um minuto e tente novamente.",
        },
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      },
    );
  }

  const contentType = request.headers
    .get("content-type")
    ?.split(";", 1)[0]
    ?.trim();
  if (contentType !== "application/json") {
    return Response.json(
      {
        error: {
          code: "UNSUPPORTED_MEDIA_TYPE",
          message: "Envie os dados no formato JSON.",
        },
      },
      { status: 415, headers: { "Cache-Control": "no-store" } },
    );
  }

  const bodyResult = await readJsonBody(request);
  if (!bodyResult.ok && bodyResult.reason === "payload_too_large") {
    return Response.json(
      {
        error: {
          code: "PAYLOAD_TOO_LARGE",
          message: "O conteúdo enviado excede o limite permitido.",
        },
      },
      { status: 413, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!bodyResult.ok) {
    return Response.json(
      {
        error: {
          code: "INVALID_JSON",
          message: "O conteúdo enviado não é um JSON válido.",
        },
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const parsed = createOccurrenceSchema.safeParse(bodyResult.value);
  if (!parsed.success) {
    return Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Revise os campos destacados.",
          fields: toRecordErrors(parsed.error.issues),
        },
      },
      { status: 422, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const occurrence = createOccurrence(parsed.data);
    return Response.json(
      { data: occurrence },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      {
        error: {
          code: "CREATE_FAILED",
          message: "Não foi possível salvar a ocorrência. Tente novamente.",
        },
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
