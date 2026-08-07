import { MapPin } from "lucide-react";

export function LogoMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-surface shadow-lg shadow-primary/15">
        <MapPin className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
      </span>
      {!compact ? (
        <span className="leading-none">
          <span className="block text-base font-bold tracking-tight">CiviSense</span>
          <span className="font-data mt-1 block text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted">
            Joinville
          </span>
        </span>
      ) : null}
    </span>
  );
}
