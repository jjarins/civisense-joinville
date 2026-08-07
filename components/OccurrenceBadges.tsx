import { Circle } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { getKindMeta, getSeverityMeta, getStatusMeta } from "@/lib/format";
import type { OccurrenceKind, OccurrenceStatus, Severity } from "@/lib/types";

export function KindBadge({ kind }: { kind: OccurrenceKind }) {
  const meta = getKindMeta(kind);
  const tone = kind === "urban" ? "info" : kind === "climatic" ? "success" : "neutral";
  return <Badge tone={tone}>Ocorrência {meta.label}</Badge>;
}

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
