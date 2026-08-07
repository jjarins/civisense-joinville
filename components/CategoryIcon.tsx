import {
  Ban,
  CircleAlert,
  Construction,
  Droplets,
  Lightbulb,
  Mountain,
  TreePine,
  type LucideIcon,
} from "lucide-react";

import type { OccurrenceCategory } from "@/lib/types";

const icons: Record<OccurrenceCategory, LucideIcon> = {
  flooding: Droplets,
  pothole: Construction,
  fallen_tree: TreePine,
  lighting: Lightbulb,
  road_block: Ban,
  landslide: Mountain,
  other: CircleAlert,
};

export function CategoryIcon({ category, className }: { category: OccurrenceCategory; className?: string }) {
  const Icon = icons[category];
  return <Icon className={className} aria-hidden="true" />;
}
