import { CiviSenseApp } from "@/components/CiviSenseApp";
import { DEFAULT_FILTERS } from "@/lib/constants";
import { getDatabaseMode } from "@/lib/db";
import { listOccurrences } from "@/lib/repository";
import type { OccurrenceFilters } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default function HomePage() {
  const initial = listOccurrences({ ...DEFAULT_FILTERS } as OccurrenceFilters);

  return (
    <CiviSenseApp
      isEphemeralDeployment={getDatabaseMode() === "ephemeral"}
      initialData={{
        ...initial,
        generatedAt: new Date().toISOString(),
      }}
    />
  );
}
