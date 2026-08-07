import { CiviSenseApp } from "@/components/CiviSenseApp";
import { DEFAULT_FILTERS } from "@/lib/constants";
import { listOccurrences } from "@/lib/repository";
import type { OccurrenceFilters } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default function HomePage() {
  const initial = listOccurrences({ ...DEFAULT_FILTERS } as OccurrenceFilters);

  return (
    <CiviSenseApp
      isEphemeralPreview={process.env.VERCEL_ENV === "preview"}
      initialData={{
        ...initial,
        generatedAt: new Date().toISOString(),
      }}
    />
  );
}
