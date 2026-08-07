const OFFICIAL_NEIGHBORHOODS_URL =
  "https://geo.joinville.sc.gov.br/server/rest/services/Hosted/BAIRROS/FeatureServer/3/query?where=1%3D1&outFields=nome_bairr&returnGeometry=true&outSR=4326&f=geojson&geometryPrecision=5&maxAllowableOffset=0.0002";

export const revalidate = 86_400;
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface FeatureCollectionShape {
  type: "FeatureCollection";
  features: unknown[];
}

function isFeatureCollection(value: unknown): value is FeatureCollectionShape {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<FeatureCollectionShape>;
  return candidate.type === "FeatureCollection" && Array.isArray(candidate.features);
}

export async function GET(): Promise<Response> {
  try {
    const response = await fetch(OFFICIAL_NEIGHBORHOODS_URL, {
      headers: { Accept: "application/geo+json, application/json" },
      next: { revalidate },
    });

    if (!response.ok) {
      throw new Error(`SIMGeo respondeu com status ${response.status}.`);
    }

    const data: unknown = await response.json();
    if (!isFeatureCollection(data)) {
      throw new Error("Resposta geográfica inválida.");
    }

    return Response.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    return Response.json(
      {
        error: {
          code: "OFFICIAL_BOUNDARIES_UNAVAILABLE",
          message: "Os limites oficiais dos bairros estão temporariamente indisponíveis.",
        },
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
