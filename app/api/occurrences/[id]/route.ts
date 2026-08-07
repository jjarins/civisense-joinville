import { getOccurrenceById } from "@/lib/repository";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext): Promise<Response> {
  const { id } = await context.params;

  if (!/^[a-zA-Z0-9-]{3,80}$/.test(id)) {
    return Response.json(
      { error: { code: "INVALID_ID", message: "Identificador inválido." } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const occurrence = getOccurrenceById(id);
    if (!occurrence) {
      return Response.json(
        { error: { code: "NOT_FOUND", message: "Ocorrência não encontrada." } },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    return Response.json(
      { data: occurrence },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      {
        error: {
          code: "DATABASE_UNAVAILABLE",
          message: "Não foi possível carregar esta ocorrência agora.",
        },
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
