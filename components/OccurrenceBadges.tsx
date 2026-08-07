import { Circle } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { getSeverityMeta, getStatusMeta } from "@/lib/format";
import type { OccurrenceStatus, Severity } from "@/lib/types";

export function SeverityBadge({ severity }: { severity: Severity }) {
  const meta = getSeverityMeta(severity);
  const tone =
    severity === "critical"
      ? "critical"
      : severity === "high"
        ? "danger"
        : severity === "moderate"
          ? "warning"
          : "success";
  return <Badge tone={tone}>Gravidade {meta.label}</Badge>;
}

export function StatusBadge({ status }: { status: OccurrenceStatus }) {
  const meta = getStatusMeta(status);
  const tone = status === "resolved" ? "success" : status === "in_review" ? "warning" : "danger";
  return (
    <Badge tone={tone}>
      <Circle className="h-2 w-2 fill-current" aria-hidden="true" />
      {meta.label}
    </Badge>
  );
}
