export function MapSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`skeleton grid w-full place-items-center rounded-2xl ${compact ? "h-72" : "h-[32rem]"}`}
      aria-busy="true"
      aria-live="polite"
    >
      <span className="rounded-lg bg-surface/90 px-3 py-2 text-sm font-semibold text-muted">
        Carregando mapa…
      </span>
    </div>
  );
}
