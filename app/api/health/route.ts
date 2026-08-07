import { checkDatabaseHealth } from "@/lib/repository";
import { getDatabaseMode } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(): Promise<Response> {
  try {
    const healthy = checkDatabaseHealth();
    return Response.json(
      {
        status: healthy ? "healthy" : "unhealthy",
        service: "civisense-joinville",
        persistence: getDatabaseMode(),
        timestamp: new Date().toISOString(),
      },
      {
        status: healthy ? 200 : 503,
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch {
    return Response.json(
      {
        status: "unhealthy",
        service: "civisense-joinville",
        timestamp: new Date().toISOString(),
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
